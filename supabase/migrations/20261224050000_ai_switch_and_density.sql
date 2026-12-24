-- 1. The AI switch is a setting, not the newest line of a log that gets cleaned and leaves with its author.
create table if not exists public.ai_settings (
  id boolean primary key default true check (id),
  enabled boolean not null default true,
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now()
);
alter table public.ai_settings enable row level security;
revoke all on public.ai_settings from public, anon, authenticated, service_role;
grant select on public.ai_settings to service_role;
insert into public.ai_settings(enabled) values (coalesce(
  (select system_action <> 'disabled_ai' from public.ai_system_logs where log_type='system' order by created_at desc limit 1), true))
  on conflict (id) do nothing;

create or replace function public.set_ai_enabled(p_actor uuid, p_enabled boolean)
returns void language plpgsql security definer set search_path='' as $$
begin
  if p_actor is null or p_enabled is null then raise exception 'Invalid AI setting' using errcode='22023'; end if;
  insert into public.ai_settings(id, enabled, updated_by) values (true, p_enabled, p_actor)
    on conflict (id) do update set enabled=excluded.enabled, updated_by=excluded.updated_by, updated_at=now();
  insert into public.ai_system_logs(log_type, system_action, user_id, user_email)
    values ('system', case when p_enabled then 'enabled_ai' else 'disabled_ai' end, p_actor,
      (select email from auth.users where id=p_actor));
end $$;
revoke all on function public.set_ai_enabled(uuid, boolean) from public, anon, authenticated;
grant execute on function public.set_ai_enabled(uuid, boolean) to service_role;

-- 2. People per square kilometre always follows the district's own population and area.
create or replace function public.derive_population_density()
returns trigger language plpgsql set search_path='' as $$
begin
  if new.population > 0 and new.district_area_sqm > 0 then
    new.population_density := round(new.population::numeric * 1000000 / new.district_area_sqm::numeric);
  end if;
  return new;
end $$;
revoke all on function public.derive_population_density() from public, anon, authenticated;
drop trigger if exists release_derive_density on public.district_filter_data;
create trigger release_derive_density before insert or update on public.district_filter_data
  for each row execute function public.derive_population_density();

-- Existing rows, without marking every district as freshly updated.
alter table public.district_filter_data disable trigger user;
update public.district_filter_data
  set population_density = round(population::numeric * 1000000 / district_area_sqm::numeric)
  where population > 0 and district_area_sqm > 0;
alter table public.district_filter_data enable trigger user;
