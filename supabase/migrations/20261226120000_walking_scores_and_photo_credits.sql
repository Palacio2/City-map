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

insert into public.translations as t(translation_key, uk, en, pl) values
  ('district.photo.author', 'Фото', 'Photo', 'Fot.'),
  ('district.scores.names.green', 'Зелень', 'Green space', 'Zieleń'),
  ('district.scores.names.health', 'Медицина', 'Health care', 'Zdrowie'),
  ('district.scores.names.kids', 'Дітям', 'For children', 'Dla dzieci'),
  ('district.scores.names.leisure', 'Дозвілля', 'Leisure', 'Rozrywka'),
  ('district.scores.names.price', 'Доступність житла', 'Housing affordability', 'Dostępność cenowa mieszkań'),
  ('district.scores.names.quiet', 'Тиша', 'Quiet', 'Cisza'),
  ('district.scores.names.shops', 'Магазини', 'Shops', 'Sklepy'),
  ('district.scores.names.transport', 'Транспорт', 'Transport', 'Transport'),
  ('district.scores.not_enough_data', 'Недостатньо даних', 'Not enough data', 'Za mało danych'),
  ('district.scores.place', 'Місце в місті: {{place}} з {{total}}.', 'Place in the city: {{place}} of {{total}}.', 'Miejsce w mieście: {{place}} z {{total}}.'),
  ('district.scores.sources', 'Що більше число, то краще. Відстані пораховано пішки, тишу за картою шуму міста 2021 року, ціни проти типових у місті. Джерела: © OpenStreetMap, розклад перевізника, карта шуму, реєстр угод.', 'The higher, the better. Distances are on foot, quiet is from the city noise map of 2021, prices are compared with typical ones in the city. Sources: © OpenStreetMap, public transport timetable, noise map, register of sales.', 'Im wyższa liczba, tym lepiej. Odległości liczone pieszo, cisza według mapy hałasu miasta z 2021 roku, ceny w porównaniu z typowymi w mieście. Źródła: © OpenStreetMap, rozkład przewoźnika, mapa hałasu, rejestr transakcji.'),
  ('district.scores.why.few_houses', 'Проданих будинків за два роки: {{count}}.', 'Houses sold in two years: {{count}}.', 'Sprzedanych domów w ciągu dwóch lat: {{count}}.'),
  ('district.scores.why.few_sales', 'Ціна приблизна, угод за два роки: {{count}}.', 'The price is approximate, sales in two years: {{count}}.', 'Cena przybliżona, transakcji w ciągu dwóch lat: {{count}}.'),
  ('district.scores.why.green', 'Парк або ліс від 1 га до 8 хвилин пішки: {{green}}% мешканців.', 'A park or forest of 1 ha or more within 8 minutes on foot: {{green}}% of residents.', 'Park lub las od 1 ha do 8 minut pieszo: {{green}}% mieszkańców.'),
  ('district.scores.why.health', 'Аптека до 10 хвилин: {{pharmacy}}% мешканців. Лікар або поліклініка до 15 хвилин: {{doctor}}%.', 'Pharmacy within 10 minutes: {{pharmacy}}% of residents. Doctor or clinic within 15 minutes: {{doctor}}%.', 'Apteka do 10 minut: {{pharmacy}}% mieszkańców. Lekarz lub przychodnia do 15 minut: {{doctor}}%.'),
  ('district.scores.why.house', 'Квартир тут майже не продають. Будинок {{price}}, типовий у місті {{typical}}.', 'Flats are hardly ever sold here. A house {{price}}, typical in the city {{typical}}.', 'Mieszkań prawie się tu nie sprzedaje. Dom {{price}}, typowo w mieście {{typical}}.'),
  ('district.scores.why.kids', 'Початкова школа до 15 хвилин: {{school}}% мешканців. Садок до 10 хвилин: {{kindergarten}}%. Майданчик до 5 хвилин: {{playground}}%.', 'Primary school within 15 minutes: {{school}}% of residents. Kindergarten within 10 minutes: {{kindergarten}}%. Playground within 5 minutes: {{playground}}%.', 'Szkoła podstawowa do 15 minut: {{school}}% mieszkańców. Przedszkole do 10 minut: {{kindergarten}}%. Plac zabaw do 5 minut: {{playground}}%.'),
  ('district.scores.why.leisure', 'Кафе до 10 хвилин: {{cafe}}% мешканців. Культура до 15 хвилин: {{culture}}%. Спортзал або басейн до 15 хвилин: {{gym}}%. Поле чи тренажери до 8 хвилин: {{pitch}}%.', 'Café within 10 minutes: {{cafe}}% of residents. Culture within 15 minutes: {{culture}}%. Gym or pool within 15 minutes: {{gym}}%. Sports pitch within 8 minutes: {{pitch}}%.', 'Kawiarnia do 10 minut: {{cafe}}% mieszkańców. Kultura do 15 minut: {{culture}}%. Siłownia lub basen do 15 minut: {{gym}}%. Boisko do 8 minut: {{pitch}}%.'),
  ('district.scores.why.quiet', 'З найгучнішого боку будинку до 55 дБ у {{quiet}}% мешканців, від 65 дБ у {{loud}}%.', 'On the loudest side of the building, {{quiet}}% of residents have under 55 dB and {{loud}}% have 65 dB or more.', 'Po najgłośniejszej stronie budynku do 55 dB ma {{quiet}}% mieszkańców, od 65 dB {{loud}}%.'),
  ('district.scores.why.rent', 'Оренда {{price}}, типова в районах міста {{typical}}.', 'Rent {{price}}, typical for the districts of the city {{typical}}.', 'Najem {{price}}, typowo w dzielnicach miasta {{typical}}.'),
  ('district.scores.why.sale', 'Продаж {{price}} за м², типова ціна {{typical}}.', 'Sale {{price}} per m², typical {{typical}}.', 'Sprzedaż {{price}} za m², typowo {{typical}}.'),
  ('district.scores.why.shops', 'Продукти до 5 хвилин: {{food}}% мешканців. Супермаркет до 10 хвилин: {{supermarket}}%. Поштомат до 5 хвилин: {{locker}}%. Пошта або банк до 15 хвилин: {{post}}%.', 'Groceries within 5 minutes: {{food}}% of residents. Supermarket within 10 minutes: {{supermarket}}%. Parcel locker within 5 minutes: {{locker}}%. Post office or bank within 15 minutes: {{post}}%.', 'Sklep spożywczy do 5 minut: {{food}}% mieszkańców. Supermarket do 10 minut: {{supermarket}}%. Paczkomat do 5 minut: {{locker}}%. Poczta lub bank do 15 minut: {{post}}%.'),
  ('district.scores.why.transport', 'Зупинка до 400 м: {{stop}}% мешканців. Рейсів на годину в один бік: {{weekday}} у будні вдень, {{saturday}} у суботу.', 'A stop within 400 m: {{stop}}% of residents. Departures per hour one way: {{weekday}} on weekdays, {{saturday}} on Saturdays.', 'Przystanek do 400 m: {{stop}}% mieszkańców. Kursów na godzinę w jedną stronę: {{weekday}} w dzień roboczy, {{saturday}} w sobotę.'),
  ('district.views.figures', 'Цифри', 'Figures', 'Liczby'),
  ('district.views.label', 'Що показати', 'What to show', 'Co pokazać'),
  ('district.views.scores', 'Як тут жити', 'Living here', 'Jak się tu mieszka')
on conflict(translation_key) do update set uk=excluded.uk,en=excluded.en,pl=excluded.pl;
