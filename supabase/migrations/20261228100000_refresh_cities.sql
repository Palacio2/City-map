-- Prices, salaries, residents and places of the collected cities become old, so the night robot reads them again every three months.
-- A figure that a person corrected is left alone: the robot remembers what it wrote itself and changes only that.

alter table public.cities
  add column if not exists refreshed_at timestamptz,
  add column if not exists refresh_tried_at timestamptz,
  add column if not exists refresh_failures integer not null default 0;

-- Cities checked by an admin stay as they are until the owner decides otherwise.
alter table public.autopilot_settings add column if not exists refresh_verified boolean not null default false;

create table if not exists public.district_robot_figures (
  district_id uuid primary key references public.districts(id) on delete cascade,
  figures jsonb not null
);
alter table public.district_robot_figures enable row level security;
revoke all on public.district_robot_figures from public, anon, authenticated;
grant all on public.district_robot_figures to service_role;

-- What may change with time. Boundaries, areas, the shares of residents by homes, photos and scores are not here.
create or replace function public.is_refreshed_figure(p_key text) returns boolean
  language sql immutable set search_path to '' as $function$
  select p_key like '%\_count' or p_key in ('average_rent_price','average_sale_price_sqm','average_salary','unemployment_rate','city_population','registered_population');
$function$;

create or replace function public.remember_robot_figures(p_city uuid) returns void
  language sql security definer set search_path to '' as $function$
  insert into public.district_robot_figures(district_id,figures)
    select f.district_id,(select jsonb_object_agg(key,value) from jsonb_each(to_jsonb(f)) where public.is_refreshed_figure(key))
    from public.district_filter_data f join public.districts d on d.id=f.district_id where d.city_id=p_city
    on conflict(district_id) do nothing;
$function$;

-- Nobody has edited a district since the collection (every last_updated is the moment of the collection), so all of it is the robot's.
select public.remember_robot_figures(id) from public.cities;

-- Whatever stores a new city, its first figures are the robot's.
do $collected$ declare definition text := pg_get_functiondef('public.save_collected_city(text,text,jsonb,jsonb)'::regprocedure); begin
  if position('remember_robot_figures' in definition)=0 then
    if position('  return city;' in definition)=0 then raise exception 'Unexpected save_collected_city'; end if;
    execute replace(definition,'  return city;','  perform public.remember_robot_figures(city);'||chr(10)||'  return city;');
  end if;
end $collected$;

-- The city with the oldest figures. One that failed waits for the next night.
create or replace function public.next_city_to_refresh() returns jsonb
  language plpgsql security definer set search_path to '' as $function$
declare city record;
begin
  if not (select enabled from public.autopilot_settings) then return null; end if;
  select c.id,c.name into city from public.cities c join public.countries co on co.id=c.country_id
    where co.name='Polska' and coalesce(c.refreshed_at,c.created_at)<now()-interval '3 months'
      and (c.refresh_tried_at is null or c.refresh_tried_at<now()-interval '20 hours')
      and (c.data_state<>'verified' or (select refresh_verified from public.autopilot_settings))
      and exists(select 1 from public.districts d join public.district_robot_figures r on r.district_id=d.id where d.city_id=c.id)
    order by coalesce(c.refreshed_at,c.created_at),c.id limit 1 for update of c skip locked;
  if not found then return null; end if;
  update public.cities set refresh_tried_at=now() where id=city.id;
  return jsonb_build_object('id',city.id,'name',city.name);
end $function$;

-- p_rows: [{id, changes: {field: {from, to}}, poi_data?}]. A figure is written only while it still has the value the robot compared with.
-- p_complete is false when a source gave nothing: the city is tried again the next nights, three times at most.
create or replace function public.save_refreshed_city(p_city uuid, p_rows jsonb, p_problems jsonb, p_complete boolean) returns integer
  language plpgsql security definer set search_path to '' as $function$
declare item jsonb; district uuid; current_figures jsonb; accepted jsonb; saved integer := 0;
begin
  if jsonb_typeof(p_rows)<>'array' or jsonb_array_length(p_rows)>1000 then raise exception 'Invalid district batch'; end if;
  perform pg_advisory_xact_lock(hashtextextended('city-population:'||p_city::text,0));
  if exists(select 1 from jsonb_array_elements(p_rows) r cross join jsonb_object_keys(r->'changes') k where not public.is_refreshed_figure(k)) then
    raise exception 'This figure is not refreshed';
  end if;
  for item in select value from jsonb_array_elements(p_rows) order by value->>'id' loop
    district := (item->>'id')::uuid;
    if not exists(select 1 from public.districts where id=district and city_id=p_city) then raise exception 'District of another city'; end if;
    select to_jsonb(f) into current_figures from public.district_filter_data f where f.district_id=district for update;
    select jsonb_object_agg(key,value->'to') into accepted from jsonb_each(item->'changes')
      where coalesce(current_figures->key,'null')=coalesce(value->'from','null') and jsonb_typeof(value->'to')='number';
    if accepted is not null then
      perform public.write_district_record('district_filter_data',accepted||jsonb_build_object('district_id',district,'last_updated',now(),'data_updated_at',now()));
      update public.district_robot_figures set figures=figures||accepted where district_id=district;
      saved := saved+1;
    end if;
    if item ? 'poi_data' then update public.district_geo_data set poi_data=item->'poi_data' where district_id=district; end if;
  end loop;
  -- The robot knows the new city total for every district, also for those the triggers have filled in.
  update public.district_robot_figures r set figures=r.figures||jsonb_build_object('city_population',f.city_population)
    from public.district_filter_data f join public.districts d on d.id=f.district_id
    where r.district_id=f.district_id and d.city_id=p_city
      and exists(select 1 from jsonb_array_elements(p_rows) x where (x#>'{changes,city_population,to}')=to_jsonb(f.city_population));
  update public.autopilot_cities set problems=coalesce(p_problems,'[]'::jsonb)||coalesce((select jsonb_agg(value) from jsonb_array_elements(problems) where value->>'code' not like 'refresh\_%'),'[]'::jsonb)
    where city_id=p_city;
  -- New prices and places need new scores.
  update public.cities set scores_at=case when saved>0 then null else scores_at end,
    refreshed_at=case when p_complete or refresh_failures>=2 then now() else refreshed_at end,
    refresh_failures=case when p_complete or refresh_failures>=2 then 0 else refresh_failures+1 end
    where id=p_city;
  return saved;
end $function$;

revoke all on function public.is_refreshed_figure(text), public.remember_robot_figures(uuid), public.next_city_to_refresh(),
  public.save_refreshed_city(uuid,jsonb,jsonb,boolean) from public, anon, authenticated;
grant execute on function public.is_refreshed_figure(text), public.remember_robot_figures(uuid), public.next_city_to_refresh(),
  public.save_refreshed_city(uuid,jsonb,jsonb,boolean) to service_role;

insert into public.translations as t(translation_key, uk, en, pl) values
  ('admin_autopilot.problem.refresh_price', 'Нова ціна продажу {{now}} zł/м² надто відрізняється, лишилася попередня: {{before}}', 'The new sale price of {{now}} zł/m² is too different, the previous one stays: {{before}}', 'Nowa cena sprzedaży {{now}} zł/m² zbyt się różni, została poprzednia: {{before}}'),
  ('admin_autopilot.problem.refresh_rent', 'Нова оренда {{now}} zł надто відрізняється, лишилася попередня: {{before}}', 'The new rent of {{now}} zł is too different, the previous one stays: {{before}}', 'Nowy czynsz {{now}} zł zbyt się różni, został poprzedni: {{before}}'),
  ('admin_autopilot.problem.refresh_places', 'На новій карті надто мало закладів ({{now}} замість {{before}}), лишилися попередні', 'The new map has too few places ({{now}} instead of {{before}}), the previous ones stay', 'Na nowej mapie jest za mało obiektów ({{now}} zamiast {{before}}), zostały poprzednie')
on conflict (translation_key) do update set uk = excluded.uk, en = excluded.en, pl = excluded.pl;
