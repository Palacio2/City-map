-- The shape of every city for its card. cityCountrySelect draws a missing one from the borders of the districts and keeps it here.
create table if not exists public.city_outlines (
  city_id uuid primary key references public.cities(id) on delete cascade,
  -- An SVG path; empty when the borders cannot be drawn, so that nobody tries again until they change.
  path text not null
);
alter table public.city_outlines enable row level security;
revoke all on public.city_outlines from public, anon, authenticated;
grant all on public.city_outlines to service_role;

-- New, changed or removed borders: the old shape goes, the next visitor of the home page gets a new one.
create or replace function public.forget_city_outline() returns trigger
  language plpgsql security definer set search_path to '' as $function$
begin
  if tg_table_name='districts' then
    delete from public.city_outlines where city_id=old.city_id;
  else
    delete from public.city_outlines o using public.districts d where d.id=new.district_id and o.city_id=d.city_id;
  end if;
  return null;
end $function$;
revoke all on function public.forget_city_outline() from public, anon, authenticated;
drop trigger if exists district_geo_data_forget_outline on public.district_geo_data;
create trigger district_geo_data_forget_outline after insert or update of geojson on public.district_geo_data
  for each row execute function public.forget_city_outline();
drop trigger if exists districts_forget_outline on public.districts;
create trigger districts_forget_outline after delete on public.districts
  for each row execute function public.forget_city_outline();

create or replace view public.popular_cities_view as
  select c.id as city_id, c.name as city_name, c.is_available, co.name as country_name,
    (select count(*) from public.districts d where d.city_id=c.id and d.is_available) as districts_count,
    coalesce((select sum(v.visit_count) from public.user_district_visits v join public.districts d on d.id=v.district_id
      where d.city_id=c.id and d.is_available),0::bigint) as total_visits,
    o.path as outline
  from public.cities c join public.countries co on co.id=c.country_id left join public.city_outlines o on o.city_id=c.id
  where c.is_available;
