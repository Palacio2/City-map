-- Applies after the Edge Functions of the same release: cityCountrySelect must already read the view with the server key.

-- 1. Permissions. The ids live in shared/permissions.ts; the database only guarantees that an action never
--    outlives its tab, so the SQL functions that check an action alone cannot pass an admin without the tab.
create or replace function public.keep_consistent_permissions()
returns trigger language plpgsql set search_path='' as $$
begin
  new.allowed_tabs := array(
    select id from unnest(new.allowed_tabs) with ordinality as granted(id, position)
    where split_part(id,'.',1) = any(new.allowed_tabs) order by position);
  return new;
end $$;
revoke all on function public.keep_consistent_permissions() from public, anon, authenticated;
drop trigger if exists consistent_permissions on public.admin_profiles;
create trigger consistent_permissions before insert or update of allowed_tabs on public.admin_profiles
  for each row when (new.allowed_tabs is not null) execute function public.keep_consistent_permissions();

-- Ids that no code checks any more; the trigger removes the actions without a tab in the same update.
update public.admin_profiles set allowed_tabs = array(
  select id from unnest(allowed_tabs) with ordinality as granted(id, position)
  where id <> all (array['dashboard.analytics','manual.create','manual.edit','users.assign_cities','users.edit_access','users.edit_roles'])
  order by position)
where allowed_tabs is not null;

-- Photos are part of saving a district; "manual.edit" no longer exists.
create or replace function public.can_upload_district_photo(object_name text)
returns boolean language sql stable set search_path='' as $$
  select coalesce(
    object_name ~ '^[0-9a-fA-F-]{36}-[0-9]+[.]webp$'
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

-- 2. Browser roles get only the operations the site performs; row policies are the second barrier, not the only one.
revoke all on public.district_comments, public.favorite_districts, public.user_tracked_districts,
  public.user_subscriptions, public.translations, public.popular_cities_view from public, anon, authenticated;
grant select on public.translations to anon, authenticated;
grant select on public.user_subscriptions to authenticated;
grant select, insert, delete on public.favorite_districts, public.user_tracked_districts to authenticated;
grant select on public.district_comments to authenticated;
-- A new comment cannot choose its date (the hourly limit counts it) or its moderation state.
grant insert (district_id, user_id, content, rating) on public.district_comments to authenticated;
grant select on public.popular_cities_view to service_role;

-- New tables and functions start closed for the browser; a migration opens what is needed.
alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public revoke all on sequences from anon, authenticated;
alter default privileges in schema public revoke all on functions from anon, authenticated;

-- 3. One policy per rule instead of several copies.
drop policy if exists "Allow public read access for cities" on public.cities;
drop policy if exists public_view_cities on public.cities;
drop policy if exists "Allow public read access for countries" on public.countries;
drop policy if exists public_view_countries on public.countries;
drop policy if exists "Allow public read access for districts" on public.districts;
drop policy if exists public_view_districts on public.districts;
drop policy if exists public_view_photos on public.district_photos;
drop policy if exists "Allow public select" on public.translations;
drop policy if exists "Only super_admin can delete" on public.translations;
drop policy if exists "Only super_admin can insert" on public.translations;
drop policy if exists "Only super_admin can update" on public.translations;
drop policy if exists "Allow service role access" on public.parser_jobs;

-- An administrator's browser session must not read every subscription; the panel reads them on the server.
drop policy if exists "Admins can view all subscriptions" on public.user_subscriptions;
drop policy if exists "Service role full access" on public.user_subscriptions;
drop policy if exists "Enable select for users based on user_id" on public.user_subscriptions;
drop policy if exists "Users can see own subscriptions" on public.user_subscriptions;
drop policy if exists "Users can view own subscriptions" on public.user_subscriptions;
drop policy if exists "Users can view their own subscriptions" on public.user_subscriptions;
drop policy if exists owner_select_subscriptions on public.user_subscriptions;
create policy owner_select_subscriptions on public.user_subscriptions for select to authenticated using (user_id = (select auth.uid()));

drop policy if exists "Users can manage own favorites" on public.favorite_districts;
drop policy if exists "Users can manage their own favorites" on public.favorite_districts;
drop policy if exists owner_select_favorites on public.favorite_districts;
drop policy if exists owner_insert_favorites on public.favorite_districts;
drop policy if exists owner_delete_favorites on public.favorite_districts;
drop policy if exists owner_favorites on public.favorite_districts;
create policy owner_favorites on public.favorite_districts for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

drop policy if exists "Users can manage own tracked districts" on public.user_tracked_districts;
drop policy if exists "Users can manage their own tracked districts" on public.user_tracked_districts;
drop policy if exists owner_select_tracked on public.user_tracked_districts;
drop policy if exists owner_insert_tracked on public.user_tracked_districts;
drop policy if exists owner_delete_tracked on public.user_tracked_districts;
drop policy if exists owner_tracked on public.user_tracked_districts;
create policy owner_tracked on public.user_tracked_districts for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

drop policy if exists "Allow authenticated insert comments" on public.district_comments;
drop policy if exists owner_insert_comments on public.district_comments;
create policy owner_insert_comments on public.district_comments for insert to authenticated
  with check (user_id = (select auth.uid()));

-- 4. Deleting an account must not fail because of its tracked districts, messages or notifications.
alter table public.user_tracked_districts drop constraint if exists user_tracked_districts_user_id_fkey,
  add constraint user_tracked_districts_user_id_fkey foreign key (user_id) references auth.users(id) on delete cascade;
alter table public.contacts_messages drop constraint if exists contacts_messages_user_id_fkey,
  add constraint contacts_messages_user_id_fkey foreign key (user_id) references auth.users(id) on delete set null;
alter table public.global_notifications drop constraint if exists global_notifications_created_by_fkey,
  add constraint global_notifications_created_by_fkey foreign key (created_by) references auth.users(id) on delete set null;

-- 5. A new account only needs its statistics row; the "profiles" table does not exist.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path='' as $$
begin
  insert into public.user_stats(user_id) values (new.id) on conflict (user_id) do nothing;
  return new;
end $$;

-- 6. Functions without a caller in the site, the Edge Functions, the server, triggers or policies.
drop function if exists public.activate_license(text);
drop function if exists public.check_license_date(text);
drop function if exists public.calculate_stats_safely();
drop function if exists public.get_top_city_districts(text);
drop function if exists public.track_user_activity(text);
drop function if exists public.sync_activity_stats();
drop function if exists public.is_super_admin();

-- 7. Indexes: copies of a unique index or of its first columns go, missing ones are added.
drop index if exists public.district_filter_data_district_id_idx, public.district_geo_data_district_id_idx,
  public.unique_district_per_city, public.idx_user_subscriptions_user_created, public.user_stats_user_id_idx,
  public.favorite_districts_user_id_idx, public.countries_name_idx, public.countries_name_available_idx,
  public.cities_name_idx;
create index if not exists district_comments_district_id_idx on public.district_comments(district_id);
create index if not exists district_comments_user_created_idx on public.district_comments(user_id, created_at);
create index if not exists audit_logs_created_at_idx on public.audit_logs(created_at desc);
