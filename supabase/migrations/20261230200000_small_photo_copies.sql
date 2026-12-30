-- An editor uploads a small copy for cards beside every photo, under the same name in small/. Every other check stays the same.
create or replace function public.can_upload_district_photo(object_name text)
returns boolean language sql stable security definer set search_path='' as $$
  select coalesce(
    object_name ~ '^(small/)?[0-9a-fA-F-]{36}-[0-9]+[.]webp$'
    and (select auth.jwt()->>'aal') = 'aal2'
    and exists (
      select 1 from public.admin_profiles p
      join public.districts d on d.id::text = lower(left(regexp_replace(object_name, '^small/', ''), 36))
      where p.user_id = (select auth.uid())
        and (p.role = 'super_admin'
          or (p.role = 'admin'
              and ('manual.save' = any(p.allowed_tabs) or 'parser.run_offline' = any(p.allowed_tabs))
              and d.city_id::text = any(p.assigned_cities::text[])))
    ), false);
$$;
revoke all on function public.can_upload_district_photo(text) from public, anon;
grant execute on function public.can_upload_district_photo(text) to authenticated;
