-- "Last activity" shows the district name, which the canonical payload omitted.
create or replace function public.track_district_visit(district_data jsonb)
returns void language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid(); district uuid; canonical jsonb; favorite jsonb;
begin
  if actor is null then raise exception 'Authentication required' using errcode='42501'; end if;
  if district_data is null or jsonb_typeof(district_data)<>'object' or octet_length(district_data::text)>4096
    or jsonb_typeof(district_data->'id') is distinct from 'string' then
    raise exception 'Invalid district payload' using errcode='22023';
  end if;
  district:=(district_data->>'id')::uuid;
  select jsonb_build_object('id',d.id,'name',d.name,'city',c.name,'country',co.name) into canonical
    from public.districts d join public.cities c on c.id=d.city_id join public.countries co on co.id=c.country_id
    where d.id=district and d.is_available is true and c.is_available is true;
  if canonical is null then raise exception 'District unavailable' using errcode='22023'; end if;
  if not public.claim_activity_event('visit',district::text) then return; end if;
  insert into public.user_district_visits as v(user_id,district_id,visit_count,last_visited_at,district_data)
    values(actor,district,1,now(),canonical) on conflict(user_id,district_id) do update set
    visit_count=least(2147483647,greatest(0,coalesce(v.visit_count,0))::bigint+1)::integer,
    last_visited_at=now(),district_data=excluded.district_data;
  insert into public.user_activity_logs as l(user_id,activity_date,searches_count,comparisons_count)
    values(actor,current_date,1,0) on conflict(user_id,activity_date) do update set
    searches_count=least(2147483647,greatest(0,coalesce(l.searches_count,0))::bigint+1)::integer;
  -- Resolve historical favorites from geography too; never replay old client JSON.
  select jsonb_build_object('id',d.id,'name',d.name,'city',c.name,'country',co.name) into favorite
    from public.user_district_visits v join public.districts d on d.id=v.district_id
    join public.cities c on c.id=d.city_id join public.countries co on co.id=c.country_id
    where v.user_id=actor and d.is_available is true and c.is_available is true
    order by v.visit_count desc,v.last_visited_at desc,d.id limit 1;
  insert into public.user_stats as s(user_id,viewed_districts_count,favorite_district,last_active)
    values(actor,1,favorite,now()) on conflict(user_id) do update set
    viewed_districts_count=least(2147483647,greatest(0,coalesce(s.viewed_districts_count,0))::bigint+1)::integer,
    favorite_district=favorite,last_active=now();
end $$;

update public.user_stats s set favorite_district=s.favorite_district||jsonb_build_object('name',d.name)
from public.districts d
where s.favorite_district->>'id'=d.id::text and s.favorite_district->>'name' is null;

revoke all on function public.track_district_visit(jsonb) from public,anon;
grant execute on function public.track_district_visit(jsonb) to authenticated,service_role;
