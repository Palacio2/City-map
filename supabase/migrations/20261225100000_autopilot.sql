-- Automatic collection: the parser goes through the cities of Poland by itself, admins only check the result.

-- Cities that existed before were entered and checked by hand.
alter table public.cities add column if not exists data_state text not null default 'verified';
alter table public.cities drop constraint if exists cities_data_state_check;
alter table public.cities add constraint cities_data_state_check check (data_state in ('collected','suspicious','verified'));

-- Residents of a district by the census grid. It divides the city total more exactly than the area of residential buildings.
alter table public.district_filter_data add column if not exists population_estimate integer check (population_estimate >= 0);

create table if not exists public.autopilot_settings (
  id boolean primary key default true check (id),
  enabled boolean not null default false
);
insert into public.autopilot_settings default values on conflict do nothing;

create table if not exists public.autopilot_cities (
  terc text primary key,
  name text not null,
  population integer not null,
  state text not null default 'waiting' check (state in ('waiting','running','collected','failed')),
  attempts integer not null default 0,
  error text,
  problems jsonb not null default '[]'::jsonb,
  city_id uuid references public.cities(id) on delete set null,
  updated_at timestamptz not null default now()
);
create index if not exists autopilot_cities_city_id_idx on public.autopilot_cities(city_id);
-- Only the parser and the admin functions work with these tables.
alter table public.autopilot_settings enable row level security;
alter table public.autopilot_cities enable row level security;
revoke all on public.autopilot_settings, public.autopilot_cities from public, anon, authenticated;
grant all on public.autopilot_settings, public.autopilot_cities to service_role;

create or replace function public.sync_autopilot_queue(p_cities jsonb) returns void
  language sql security definer set search_path to '' as $function$
  insert into public.autopilot_cities(terc,name,population)
    select terc,name,population from jsonb_to_recordset(p_cities) as c(terc text,name text,population integer)
    on conflict(terc) do update set name=excluded.name,population=excluded.population;
$function$;

-- The largest city that the site does not have yet. After three failures it waits for an admin.
create or replace function public.next_autopilot_city() returns jsonb
  language plpgsql security definer set search_path to '' as $function$
declare city public.autopilot_cities;
begin
  if not (select enabled from public.autopilot_settings) then return null; end if;
  select q.* into city from public.autopilot_cities q
    where q.attempts<3 and (q.state<>'running' or q.updated_at<now()-interval '3 hours')
      and (q.state<>'failed' or q.updated_at<now()-interval '12 hours')
      and not exists(select 1 from public.cities c join public.countries co on co.id=c.country_id
        where lower(c.name)=lower(q.name) and co.name='Polska')
    order by q.population desc,q.terc limit 1 for update skip locked;
  if not found then return null; end if;
  update public.autopilot_cities set state='running',attempts=attempts+1,error=null,updated_at=now() where terc=city.terc;
  return jsonb_build_object('terc',city.terc,'name',city.name);
end $function$;

create or replace function public.fail_autopilot_city(p_terc text, p_error text) returns void
  language sql security definer set search_path to '' as $function$
  update public.autopilot_cities set state='failed',error=left(p_error,500),updated_at=now() where terc=p_terc;
$function$;

-- Stores a new city as a whole. A city that is already on the site is never touched.
create or replace function public.save_collected_city(p_terc text, p_state text, p_problems jsonb, p_rows jsonb) returns uuid
  language plpgsql security definer set search_path to '' as $function$
declare queued public.autopilot_cities; country uuid; city uuid; district uuid; item jsonb;
begin
  if p_state not in ('collected','suspicious') then raise exception 'Only a person can verify a city'; end if;
  if jsonb_typeof(p_rows)<>'array' or jsonb_array_length(p_rows) not between 1 and 1000 then raise exception 'Invalid district batch'; end if;
  select * into queued from public.autopilot_cities where terc=p_terc for update;
  if not found then raise exception 'City is not in the queue'; end if;
  select id into country from public.countries where name='Polska';
  if country is null then raise exception 'Poland is missing in countries'; end if;
  if exists(select 1 from public.cities where country_id=country and lower(name)=lower(queued.name)) then raise exception 'City already exists'; end if;

  insert into public.cities(name,country_id,is_available,data_state) values(queued.name,country,p_state='collected',p_state) returning id into city;
  perform pg_advisory_xact_lock(hashtextextended('city-population:'||city::text,0));
  for item in select value from jsonb_array_elements(p_rows) loop
    insert into public.districts(name,city_id,is_available) values(item->>'name',city,true) returning id into district;
    perform public.write_district_record('district_geo_data',(item->'geo')||jsonb_build_object('district_id',district));
    perform public.write_district_record('district_filter_data',(item->'metrics')||jsonb_build_object('district_id',district,'last_updated',now(),'data_updated_at',now()));
  end loop;
  update public.autopilot_cities set state='collected',problems=coalesce(p_problems,'[]'::jsonb),city_id=city,error=null,updated_at=now() where terc=p_terc;
  return city;
end $function$;

-- An admin has looked at the figures: the mark disappears and a hidden city opens.
create or replace function public.verify_city(p_actor uuid, p_city uuid) returns void
  language plpgsql security definer set search_path to '' as $function$
declare profile public.admin_profiles; previous text;
begin
  select * into profile from public.admin_profiles where user_id=p_actor;
  if profile.role is null or profile.role not in ('admin','super_admin') then raise exception 'Forbidden: Admin required' using errcode='42501'; end if;
  if profile.role<>'super_admin' and not(coalesce(profile.allowed_tabs,'{}') && array['manual.save'] and p_city=any(coalesce(profile.assigned_cities,'{}'))) then
    raise exception 'Forbidden: City outside assigned scope' using errcode='42501';
  end if;
  select data_state into previous from public.cities where id=p_city for update;
  if not found then raise exception 'City not found'; end if;
  update public.cities set data_state='verified',is_available=case when previous='suspicious' then true else is_available end where id=p_city;
  insert into public.audit_logs(admin_id,action,target_table,record_id,new_data)
    values(p_actor,'verify_city','cities',p_city::text,jsonb_build_object('previous',previous));
end $function$;

create or replace function public.set_autopilot_enabled(p_actor uuid, p_enabled boolean) returns void
  language plpgsql security definer set search_path to '' as $function$
begin
  if not exists(select 1 from public.admin_profiles where user_id=p_actor and role='super_admin') then raise exception 'Forbidden: Super admin required' using errcode='42501'; end if;
  update public.autopilot_settings set enabled=p_enabled;
  -- Switching on is also a new chance for the cities that failed.
  if p_enabled then update public.autopilot_cities set attempts=0,state='waiting' where state='failed'; end if;
  insert into public.audit_logs(admin_id,action,target_table,record_id,new_data)
    values(p_actor,'set_autopilot','autopilot_settings','true',jsonb_build_object('enabled',p_enabled));
end $function$;

revoke all on function public.sync_autopilot_queue(jsonb), public.next_autopilot_city(), public.fail_autopilot_city(text,text),
  public.save_collected_city(text,text,jsonb,jsonb), public.verify_city(uuid,uuid), public.set_autopilot_enabled(uuid,boolean) from public, anon, authenticated;
grant execute on function public.sync_autopilot_queue(jsonb), public.next_autopilot_city(), public.fail_autopilot_city(text,text),
  public.save_collected_city(text,text,jsonb,jsonb), public.verify_city(uuid,uuid), public.set_autopilot_enabled(uuid,boolean) to service_role;

-- Same as before, but the census estimate, where there is one, decides the shares instead of the residential area.
create or replace function public.reconcile_city_population(p_city uuid) returns void
  language plpgsql security definer set search_path to '' as $function$
declare total bigint; remaining bigint;
begin
  if p_city is null then return; end if;
  perform pg_advisory_xact_lock(hashtextextended('city-population:'||p_city::text,0));
  select population into total from public.city_population_totals where city_id=p_city;
  if not found then return; end if;
  select greatest(total-coalesce(sum(f.registered_population),0),0) into remaining
    from public.district_filter_data f join public.districts d on d.id=f.district_id
    where d.city_id=p_city and f.registered_population>0;
  -- Largest remainders keep the sum exact, with a stable district-id tie break.
  -- With no residential area we cannot allocate a city population: use zero,
  -- rather than retain stale district estimates from a previous denominator.
  with areas as (
    -- One measure for the whole city: residents and square metres cannot be compared.
    select f.district_id,case when bool_or(f.population_estimate>0) over() then coalesce(f.population_estimate,0)
      else greatest(coalesce(f.residential_area_sqm,0),0) end::numeric area
    from public.district_filter_data f join public.districts d on d.id=f.district_id
    where d.city_id=p_city and coalesce(f.registered_population,0)<=0
  ), shares as (
    select district_id,coalesce(remaining*area/nullif(sum(area) over(),0),0) quota from areas
  ), ranked as (
    select district_id,floor(quota) base,
      row_number() over(order by quota-floor(quota) desc,district_id) priority,
      sum(floor(quota)) over() allocated, sum(quota) over() total_quota
    from shares
  ), allocation as (
    select district_id,base+case when total_quota>0 and priority<=remaining-allocated then 1 else 0 end population
    from ranked
    union all
    select f.district_id,f.registered_population
    from public.district_filter_data f join public.districts d on d.id=f.district_id
    where d.city_id=p_city and f.registered_population>0
  )
  update public.district_filter_data f set population=a.population,city_population=total
    from allocation a where f.district_id=a.district_id
      and (f.population is distinct from a.population or f.city_population is distinct from total);
end $function$;
revoke all on function public.reconcile_city_population(uuid) from public, anon, authenticated;

-- Ratings count places per resident, so an industrial area with fifty residents got the best ones in the city.
do $rating$ declare definition text := pg_get_functiondef('public.calculate_district_ratings()'::regprocedure); begin
  if position('COALESCE(NEW.population, 0) < 300' in definition)=0 then
    if position('COALESCE(NEW.population, 0) = 0' in definition)=0 then raise exception 'Unexpected rating function'; end if;
    execute replace(definition,'COALESCE(NEW.population, 0) = 0','COALESCE(NEW.population, 0) < 300');
  end if;
end $rating$;

insert into public.translations as t(translation_key, uk, en, pl) values
  ('district.status.unverified', 'Дані про це місто зібрано автоматично й ще перевіряються.', 'The figures for this city were collected automatically and are still being checked.', 'Dane o tym mieście zebrano automatycznie i są jeszcze sprawdzane.'),
  ('district.status.population_estimated', 'Кількість мешканців розрахована, це не точні дані мерії.', 'The number of residents is an estimate, not an exact figure from the city.', 'Liczba mieszkańców jest szacunkowa, to nie są dokładne dane urzędu miasta.'),
  ('admin_autopilot.title', 'Автоматичний збір міст', 'Automatic city collection', 'Automatyczne zbieranie miast'),
  ('admin_autopilot.on', 'Увімкнено, працює вночі. У черзі міст: {{count}}', 'On, works at night. Cities in the queue: {{count}}', 'Włączone, działa w nocy. Miast w kolejce: {{count}}'),
  ('admin_autopilot.off', 'Вимкнено', 'Off', 'Wyłączone'),
  ('admin_autopilot.running', 'Зараз збирає: {{city}}', 'Collecting now: {{city}}', 'Teraz zbiera: {{city}}'),
  ('admin_autopilot.switch_on', 'Увімкнути', 'Turn on', 'Włącz'),
  ('admin_autopilot.switch_off', 'Вимкнути', 'Turn off', 'Wyłącz'),
  ('admin_autopilot.verify', 'Перевірено', 'Checked', 'Sprawdzone'),
  ('admin_autopilot.hidden', 'сховане на сайті', 'hidden on the site', 'ukryte na stronie'),
  ('admin_autopilot.failed', 'Не вдалося зібрати:', 'Could not collect:', 'Nie udało się zebrać:'),
  ('admin_autopilot.problem.no_districts', 'Немає повних меж районів, місто зібрано цілим', 'No complete district boundaries, the city was collected as a whole', 'Brak pełnych granic dzielnic, miasto zebrano w całości'),
  ('admin_autopilot.problem.no_city_statistics', 'GUS не дав зарплату або безробіття', 'GUS gave no salary or unemployment', 'GUS nie podał wynagrodzenia lub bezrobocia'),
  ('admin_autopilot.problem.nothing_collected', 'Нічого не зібрано', 'Nothing was collected', 'Nic nie zebrano'),
  ('admin_autopilot.problem.few_sale_prices', 'Мало районів із ціною продажу', 'Few districts have a sale price', 'Mało dzielnic z ceną sprzedaży'),
  ('admin_autopilot.problem.no_area', 'Немає площі', 'No area', 'Brak powierzchni'),
  ('admin_autopilot.problem.density_high', 'Завелика густота: {{density}} осіб на км²', 'Density is too high: {{density}} people per km²', 'Zbyt duża gęstość: {{density}} osób na km²'),
  ('admin_autopilot.problem.almost_empty', 'Майже ніхто не живе: {{residents}}', 'Almost nobody lives here: {{residents}}', 'Prawie nikt nie mieszka: {{residents}}'),
  ('admin_autopilot.problem.no_everyday_places', 'Немає магазинів, зупинок і майданчиків', 'No shops, stops or playgrounds', 'Brak sklepów, przystanków i placów zabaw'),
  ('admin_autopilot.problem.price_unusual', 'Незвична ціна продажу: {{price}} zł/м², по місту {{typical}}', 'Unusual sale price: {{price}} zł/m², city {{typical}}', 'Nietypowa cena sprzedaży: {{price}} zł/m², w mieście {{typical}}'),
  ('admin_autopilot.problem.rent_unusual', 'Незвична оренда: {{rent}} zł, по місту {{typical}}', 'Unusual rent: {{rent}} zł, city {{typical}}', 'Nietypowy czynsz: {{rent}} zł, w mieście {{typical}}')
on conflict (translation_key) do update set uk = excluded.uk, en = excluded.en, pl = excluded.pl;
