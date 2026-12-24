-- 1. Deleting a district or an account and counting popularity look these rows up by a column no index starts with.
create index if not exists user_district_visits_district_id_idx on public.user_district_visits(district_id);
create index if not exists user_tracked_districts_district_id_idx on public.user_tracked_districts(district_id);
create index if not exists user_comparison_history_user_id_idx on public.user_comparison_history(user_id);
-- Two or three different values: PostgreSQL never uses these.
drop index if exists public.idx_admin_profiles_role, public.districts_available_idx;

-- 2. The same statuses as shared/feedback.ts. Old rows are not checked until they change.
alter table public.contacts_messages drop constraint if exists contacts_messages_status_check;
alter table public.contacts_messages add constraint contacts_messages_status_check
  check (status in ('new','in_progress','resolved')) not valid;

-- 3. The same roles as USER_ROLES in shared/permissions.ts: "moderator" never gave any access.
update public.admin_profiles set role = 'user' where role = 'moderator';
alter table public.admin_profiles drop constraint if exists admin_profiles_role_check;
alter table public.admin_profiles add constraint admin_profiles_role_check check (role in ('user','admin','super_admin'));

-- 4. The date of a change is kept by the database for every table that has the column.
create or replace function public.update_updated_at_column()
returns trigger language plpgsql set search_path='' as $$
begin
  new.updated_at = now();
  return new;
end $$;
revoke all on function public.update_updated_at_column() from public, anon, authenticated;
do $$ declare relation text; begin
  foreach relation in array array['district_geo_data','district_comments','admin_profiles'] loop
    execute format('drop trigger if exists set_updated_at on public.%I', relation);
    execute format('create trigger set_updated_at before update on public.%I for each row execute function public.update_updated_at_column()', relation);
  end loop;
end $$;
