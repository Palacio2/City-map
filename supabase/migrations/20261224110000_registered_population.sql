-- City halls publish registered residents per district. That figure wins over the
-- share of the city total estimated from residential area.
alter table public.district_filter_data add column if not exists registered_population integer;

insert into public.fields_config(field_code, admin_label, icon, ui_group, data_type, ui_component, source_type, parser_config,
    is_active, is_premium, is_realtor_only, is_visible_form, is_visible_table, sort_order)
  select 'registered_population', 'Зареєстровані мешканці району (дані мерії)', '👥', 'demographics', 'integer', 'input_number', 'manual', '{}'::jsonb,
    true, false, false, true, true, 93
  where not exists (select 1 from public.fields_config where field_code = 'registered_population');

-- Runs before density and ratings: triggers of one table fire in alphabetical order.
create or replace function public.apply_registered_population() returns trigger
  language plpgsql set search_path to '' as $function$
begin
  if new.registered_population > 0 then new.population := new.registered_population; end if;
  return new;
end $function$;
revoke all on function public.apply_registered_population() from public, anon, authenticated;
drop trigger if exists release_apply_registered on public.district_filter_data;
create trigger release_apply_registered before insert or update on public.district_filter_data
  for each row execute function public.apply_registered_population();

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
    select f.district_id,greatest(coalesce(f.residential_area_sqm,0),0)::numeric area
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
