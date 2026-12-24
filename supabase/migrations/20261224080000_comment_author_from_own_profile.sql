-- A sign-in through Google rewrites full_name and avatar_url, so the site keeps the person's own choice in
-- profile_name and profile_avatar (src/shared/utils/accountProfile.ts). Only the two last columns change.
create or replace function public.get_district_comments_with_users(p_district_id uuid)
returns table(id uuid, district_id uuid, user_id uuid, content text, rating integer, is_hidden boolean, created_at timestamptz, full_name text, avatar_url text)
language sql stable security definer set search_path to '' as $$
  select c.id, c.district_id, c.user_id, c.content, c.rating, c.is_hidden, c.created_at,
    coalesce(nullif(u.raw_user_meta_data->>'profile_name', ''), u.raw_user_meta_data->>'full_name'),
    coalesce(nullif(u.raw_user_meta_data->>'profile_avatar', ''), u.raw_user_meta_data->>'avatar_url')
  from public.district_comments c
  join auth.users u on u.id = c.user_id
  join public.districts d on d.id = c.district_id
  join public.cities city on city.id = d.city_id
  where c.district_id = p_district_id and c.is_hidden is false
    and d.is_available is true and city.is_available is true
  order by c.created_at desc, c.id;
$$;
revoke all on function public.get_district_comments_with_users(uuid) from public, anon, authenticated;
grant execute on function public.get_district_comments_with_users(uuid) to service_role;
