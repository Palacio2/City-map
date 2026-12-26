-- The night robot calculates the walking scores of every city: first where there are none, then again every two months.
alter table public.cities
  add column if not exists scores_at timestamptz,
  add column if not exists scores_tried_at timestamptz;
update public.cities c set scores_at=now() where scores_at is null and exists(
  select 1 from public.districts d join public.district_filter_data f on f.district_id=d.id where d.city_id=c.id and f.rating_details is not null);

-- A city that failed waits for the next night and does not hold up the others.
create or replace function public.next_city_to_score() returns jsonb
  language plpgsql security definer set search_path to '' as $function$
declare city record;
begin
  if not (select enabled from public.autopilot_settings) then return null; end if;
  select c.id,c.name into city from public.cities c join public.countries co on co.id=c.country_id
    where co.name='Polska' and (c.scores_at is null or c.scores_at<now()-interval '60 days')
      and (c.scores_tried_at is null or c.scores_tried_at<now()-interval '20 hours')
      and exists(select 1 from public.districts d join public.district_geo_data g on g.district_id=d.id where d.city_id=c.id and g.geojson is not null)
    order by c.scores_at nulls first,c.created_at,c.id limit 1 for update of c skip locked;
  if not found then return null; end if;
  update public.cities set scores_tried_at=now() where id=city.id;
  return jsonb_build_object('id',city.id,'name',city.name);
end $function$;

create or replace function public.save_city_scores(p_city uuid, p_rows jsonb) returns integer
  language plpgsql security definer set search_path to '' as $function$
declare saved integer;
begin
  update public.district_filter_data f set rating_details=r.details,data_updated_at=now()
    from jsonb_to_recordset(p_rows) as r(id uuid,details jsonb) join public.districts d on d.id=r.id
    where f.district_id=r.id and d.city_id=p_city;
  get diagnostics saved=row_count;
  if saved=0 or saved<>jsonb_array_length(p_rows) then raise exception 'Scores do not match the districts of the city'; end if;
  update public.cities set scores_at=now() where id=p_city;
  return saved;
end $function$;
revoke all on function public.next_city_to_score(), public.save_city_scores(uuid,jsonb) from public, anon, authenticated;
grant execute on function public.next_city_to_score(), public.save_city_scores(uuid,jsonb) to service_role;

insert into public.translations as t(translation_key, uk, en, pl) values
  ('district.scores.why.stops', 'Зупинка до 400 м: {{stop}}% мешканців. Розкладу цього міста у відкритому доступі ми ще не маємо.', 'A stop within 400 m: {{stop}}% of residents. We do not have an open timetable for this city yet.', 'Przystanek do 400 m: {{stop}}% mieszkańców. Otwartego rozkładu jazdy tego miasta jeszcze nie mamy.'),
  ('district.scores.why.transport_weekday', 'Зупинка до 400 м: {{stop}}% мешканців. Рейсів на годину в один бік у будні вдень: {{weekday}}.', 'A stop within 400 m: {{stop}}% of residents. Departures per hour one way on weekdays: {{weekday}}.', 'Przystanek do 400 m: {{stop}}% mieszkańców. Kursów na godzinę w jedną stronę w dzień roboczy: {{weekday}}.'),
  ('district.scores.sources', 'Що більше число, то краще. Відстані пораховано пішки, тишу за офіційною картою шуму міста, ціни проти типових у місті. Джерела: © OpenStreetMap, розклад перевізника, карта шуму, реєстр угод.', 'The higher, the better. Distances are on foot, quiet is from the official noise map of the city, prices are compared with typical ones in the city. Sources: © OpenStreetMap, public transport timetable, noise map, register of sales.', 'Im wyższa liczba, tym lepiej. Odległości liczone pieszo, cisza według oficjalnej mapy hałasu miasta, ceny w porównaniu z typowymi w mieście. Źródła: © OpenStreetMap, rozkład przewoźnika, mapa hałasu, rejestr transakcji.'),
  ('district.views.label', 'Що показати', 'What to show', 'Co pokazać'),
  ('district.views.scores', 'Як тут жити', 'Living here', 'Jak się tu mieszka'),
  ('district.views.figures', 'Цифри', 'Figures', 'Liczby')
on conflict(translation_key) do update set uk=excluded.uk,en=excluded.en,pl=excluded.pl;
