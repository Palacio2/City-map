-- The night robot looks for free photos of districts in new cities; they reach the site only after an admin confirms them.
create table if not exists public.district_photo_candidates (
  district_id uuid primary key references public.districts(id) on delete cascade,
  -- A file in the closed bucket district-photos; empty after a refusal, and the row keeps the robot from offering it again.
  path text,
  title text not null,
  author text not null,
  license text not null,
  license_url text,
  source_url text not null,
  state text not null default 'waiting' check (state in ('waiting','rejected')),
  created_at timestamptz not null default now(),
  check (state='rejected' or path is not null)
);
alter table public.district_photo_candidates enable row level security;
revoke all on public.district_photo_candidates from public, anon, authenticated;
grant all on public.district_photo_candidates to service_role;

do $$
begin
  if not exists(select 1 from information_schema.columns where table_schema='public' and table_name='cities' and column_name='photos_checked_at') then
    alter table public.cities add column photos_checked_at timestamptz, add column photos_tried_at timestamptz;
    -- Photos of the cities that are already on the site were searched and looked through by hand.
    update public.cities set photos_checked_at=now();
  end if;
end $$;

-- A city that failed waits for the next night and does not hold up the others.
create or replace function public.next_city_for_photos() returns jsonb
  language plpgsql security definer set search_path to '' as $function$
declare city record;
begin
  if not (select enabled from public.autopilot_settings) then return null; end if;
  select c.id,c.name into city from public.cities c join public.countries co on co.id=c.country_id
    where co.name='Polska' and c.photos_checked_at is null and (c.photos_tried_at is null or c.photos_tried_at<now()-interval '20 hours')
    order by c.created_at,c.id limit 1 for update of c skip locked;
  if not found then return null; end if;
  update public.cities set photos_tried_at=now() where id=city.id;
  return jsonb_build_object('id',city.id,'name',city.name);
end $function$;

create or replace function public.save_photo_candidates(p_city uuid, p_rows jsonb) returns integer
  language plpgsql security definer set search_path to '' as $function$
declare saved integer;
begin
  insert into public.district_photo_candidates(district_id,path,title,author,license,license_url,source_url)
    select r.district_id,r.path,r.title,r.author,r.license,r.license_url,r.source_url
    from jsonb_to_recordset(p_rows) as r(district_id uuid,path text,title text,author text,license text,license_url text,source_url text)
    join public.districts d on d.id=r.district_id
    where d.city_id=p_city and not exists(select 1 from public.district_photos p where p.district_id=d.id)
    on conflict(district_id) do nothing;
  get diagnostics saved=row_count;
  update public.cities set photos_checked_at=now() where id=p_city;
  return saved;
end $function$;

-- Confirmed photos go to the site with their author and licence. Returns the files that nobody needs any more.
create or replace function public.decide_district_photos(p_actor uuid, p_districts uuid[], p_approve boolean) returns text[]
  language plpgsql security definer set search_path to '' as $function$
declare profile public.admin_profiles; item record; unused text[] := '{}';
begin
  select * into profile from public.admin_profiles where user_id=p_actor;
  if profile.role is null or profile.role not in ('admin','super_admin') then raise exception 'Forbidden: Admin required' using errcode='42501'; end if;
  if profile.role<>'super_admin' and (not(coalesce(profile.allowed_tabs,'{}') && array['manual.save']) or exists(
    select 1 from public.districts d where d.id=any(p_districts) and not(d.city_id=any(coalesce(profile.assigned_cities,'{}'))))) then
    raise exception 'Forbidden: City outside assigned scope' using errcode='42501';
  end if;
  for item in select * from public.district_photo_candidates where district_id=any(p_districts) and state='waiting' for update loop
    -- An admin may have uploaded a photo meanwhile, and that one stays.
    if p_approve and not exists(select 1 from public.district_photos where district_id=item.district_id) then
      insert into public.district_photos(district_id,photo_url,is_main,author,license,license_url,source_url)
        values(item.district_id,item.path,true,item.author,item.license,item.license_url,item.source_url);
      delete from public.district_photo_candidates where district_id=item.district_id;
    else
      unused := unused||item.path;
      update public.district_photo_candidates set state='rejected',path=null where district_id=item.district_id;
    end if;
    insert into public.audit_logs(admin_id,action,target_table,record_id,new_data)
      values(p_actor,case when p_approve then 'approve_photo' else 'reject_photo' end,'district_photos',item.district_id::text,jsonb_build_object('source',item.source_url));
  end loop;
  return unused;
end $function$;

revoke all on function public.next_city_for_photos(), public.save_photo_candidates(uuid,jsonb), public.decide_district_photos(uuid,uuid[],boolean) from public, anon, authenticated;
grant execute on function public.next_city_for_photos(), public.save_photo_candidates(uuid,jsonb), public.decide_district_photos(uuid,uuid[],boolean) to service_role;

insert into public.translations as t(translation_key, uk, en, pl) values
  ('admin_autopilot.approve', 'Підтвердити', 'Confirm', 'Zatwierdź'),
  ('admin_autopilot.approve_city', 'Підтвердити всі', 'Confirm all', 'Zatwierdź wszystkie'),
  ('admin_autopilot.no_photos', 'Усі фото переглянуто.', 'All photos have been checked.', 'Wszystkie zdjęcia sprawdzono.'),
  ('admin_autopilot.open_photos', 'Фото на перевірку: {{count}}', 'Photos to check: {{count}}', 'Zdjęcia do sprawdzenia: {{count}}'),
  ('admin_autopilot.photos_hint', 'Робот знайшов ці фото у Вікіпедії. На сайті вони з''являться після підтвердження. Відхилені він більше не пропонуватиме.', 'The robot found these photos in Wikipedia. They appear on the site after you confirm them. Rejected ones will not be offered again.', 'Robot znalazł te zdjęcia w Wikipedii. Na stronie pojawią się po zatwierdzeniu. Odrzuconych nie zaproponuje ponownie.'),
  ('admin_autopilot.photos_title', 'Фото на перевірку', 'Photos to check', 'Zdjęcia do sprawdzenia'),
  ('admin_autopilot.reject', 'Відхилити', 'Reject', 'Odrzuć')
on conflict (translation_key) do update set uk = excluded.uk, en = excluded.en, pl = excluded.pl;
