-- 1. Photos are added while a district is still hidden, so the check must see hidden districts too:
--    it runs with its owner's rights and still requires the role, the permission, the city and the second factor.
create or replace function public.can_upload_district_photo(object_name text)
returns boolean language sql stable security definer set search_path='' as $$
  select coalesce(
    object_name ~ '^[0-9a-fA-F-]{36}-[0-9]+[.]webp$'
    and (select auth.jwt()->>'aal') = 'aal2'
    and exists (
      select 1 from public.admin_profiles p
      join public.districts d on d.id::text = lower(left(object_name, 36))
      where p.user_id = (select auth.uid())
        and (p.role = 'super_admin'
          or (p.role = 'admin'
              and ('manual.save' = any(p.allowed_tabs) or 'parser.run_offline' = any(p.allowed_tabs))
              and d.city_id::text = any(p.assigned_cities::text[])))
    ), false);
$$;
revoke all on function public.can_upload_district_photo(text) from public, anon;
grant execute on function public.can_upload_district_photo(text) to authenticated;

-- 2. A share of green areas may be 100 %.
alter table public.district_filter_data alter column green_spaces_percent type numeric(5,2);

-- 3. Only changed values are checked, so an old row with a wrong number can still be corrected field by field.
create or replace function public.check_district_metrics()
returns trigger language plpgsql set search_path='' as $$
declare
  before jsonb := case when tg_op = 'UPDATE' then to_jsonb(old) else '{}' end;
  field text; amount numeric; highest numeric;
begin
  for field, amount in
    select key, (value #>> '{}')::numeric from jsonb_each(to_jsonb(new))
    where jsonb_typeof(value) = 'number' and value is distinct from before->key
  loop
    highest := case
      when field like '%\_percent' or field = 'unemployment_rate' then 100
      when field like '%\_rating' or field = 'crime_level' then 10 end;
    if amount < 0 or amount > highest then
      raise exception 'Недопустиме значення %: має бути від 0%', field, coalesce(' до ' || highest, '') using errcode = '22023';
    end if;
  end loop;
  return new;
end $$;
revoke all on function public.check_district_metrics() from public, anon, authenticated;
drop trigger if exists release_check_metrics on public.district_filter_data;
create trigger release_check_metrics before insert or update on public.district_filter_data
  for each row execute function public.check_district_metrics();

create or replace function public.check_district_geometry()
returns trigger language plpgsql set search_path='' as $$
declare shape jsonb := new.geojson;
begin
  if shape is null or jsonb_typeof(shape) = 'null' then return new; end if;
  -- Older rows keep the document as text.
  if jsonb_typeof(shape) = 'string' then shape := (shape #>> '{}')::jsonb; end if;
  if shape->>'type' = 'Feature' then shape := shape->'geometry'; end if;
  if not coalesce(
    (shape->>'type' in ('Polygon', 'MultiPolygon') and jsonb_typeof(shape->'coordinates') = 'array')
    or (shape->>'type' = 'FeatureCollection' and jsonb_typeof(shape->'features') = 'array'), false)
  then raise exception 'Межі району мають бути полігоном GeoJSON' using errcode = '22023'; end if;
  return new;
end $$;
revoke all on function public.check_district_geometry() from public, anon, authenticated;
drop trigger if exists release_check_geometry_insert on public.district_geo_data;
create trigger release_check_geometry_insert before insert on public.district_geo_data
  for each row execute function public.check_district_geometry();
drop trigger if exists release_check_geometry_update on public.district_geo_data;
create trigger release_check_geometry_update before update on public.district_geo_data
  for each row when (new.geojson is distinct from old.geojson) execute function public.check_district_geometry();

alter table public.districts drop constraint if exists district_name_present;
alter table public.districts add constraint district_name_present check (btrim(name) <> '') not valid;

-- 4. A district created by hand stays hidden until an administrator publishes it.
do $$
declare
  source text := pg_get_functiondef('public.admin_geography_action(uuid,text,jsonb)'::regprocedure);
  open_insert constant text := 'insert into public.districts(name,city_id) values(label,city) returning';
  hidden_insert constant text := 'insert into public.districts(name,city_id,is_available) values(label,city,false) returning';
begin
  if position(hidden_insert in source) > 0 then return; end if;
  if position(open_insert in source) = 0 then raise exception 'admin_geography_action has changed'; end if;
  execute replace(source, open_insert, hidden_insert);
end $$;

-- 5. Hiding a city hides its districts as well.
drop policy if exists release_visible_districts on public.districts;
create policy release_visible_districts on public.districts as restrictive for select to anon, authenticated
  using (is_available and exists (select 1 from public.cities c where c.id = city_id and c.is_available));

alter table public.user_tracked_districts drop constraint if exists tracked_names_length;
alter table public.user_tracked_districts add constraint tracked_names_length
  check (greatest(char_length(country), char_length(city), char_length(district)) <= 200) not valid;
