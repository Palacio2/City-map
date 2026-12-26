-- Scores by what residents reach on foot, with the figures behind them. Where they exist, they replace the ratings
-- that divide places by residents; other districts keep the old formula.
alter table public.district_filter_data add column if not exists rating_details jsonb;
alter table public.district_filter_data drop constraint if exists district_filter_data_rating_details_check;
alter table public.district_filter_data add constraint district_filter_data_rating_details_check
  check (rating_details is null or jsonb_typeof(rating_details)='object');

create or replace function public.apply_walking_scores() returns trigger
  language plpgsql set search_path to '' as $function$
begin
  if new.rating_details is null then return new; end if;
  new.transport_rating := round((new.rating_details#>>'{transport,score}')::numeric,1);
  new.education_rating := round((new.rating_details#>>'{kids,score}')::numeric,1);
  new.medicine_rating := round((new.rating_details#>>'{health,score}')::numeric,1);
  new.commerce_rating := round((new.rating_details#>>'{shops,score}')::numeric,1);
  new.sports_rating := round((new.rating_details#>>'{leisure,score}')::numeric,1);
  new.culture_leisure_rating := new.sports_rating;
  -- No price means no rating, not a zero.
  new.economics_rating := round((new.rating_details#>>'{price,score}')::numeric,1);
  return new;
end $function$;
revoke all on function public.apply_walking_scores() from public, anon, authenticated;

-- Triggers run in the order of their names: this one has to come after update_district_ratings_trigger.
drop trigger if exists update_district_ratings_walking on public.district_filter_data;
create trigger update_district_ratings_walking before insert or update on public.district_filter_data
  for each row execute function public.apply_walking_scores();

-- Free photos may be shown only together with their author and licence.
alter table public.district_photos
  add column if not exists author text,
  add column if not exists license text,
  add column if not exists license_url text,
  add column if not exists source_url text;

-- A new photo uploaded in the admin panel must not keep the author of the previous one.
create or replace function public.forget_old_photo_credit() returns trigger
  language plpgsql set search_path to '' as $function$
begin
  if new.photo_url is distinct from old.photo_url
    and (new.author,new.license,new.license_url,new.source_url) is not distinct from (old.author,old.license,old.license_url,old.source_url) then
    new.author := null; new.license := null; new.license_url := null; new.source_url := null;
  end if;
  return new;
end $function$;
revoke all on function public.forget_old_photo_credit() from public, anon, authenticated;
drop trigger if exists district_photos_forget_credit on public.district_photos;
create trigger district_photos_forget_credit before update on public.district_photos
  for each row execute function public.forget_old_photo_credit();
