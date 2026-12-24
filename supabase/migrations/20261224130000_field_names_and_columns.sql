-- A field created in the admin panel is the only place that describes it: its row holds the names shown to
-- visitors, and the column for its values appears together with the row.
alter table public.fields_config add column if not exists labels jsonb not null default '{}';
alter table public.fields_config drop constraint if exists fields_config_labels_object;
alter table public.fields_config add constraint fields_config_labels_object check (jsonb_typeof(labels) = 'object');

update public.fields_config f set labels = jsonb_build_object('uk', n.uk, 'en', n.en, 'pl', n.pl)
from (values
  ('average_rent_price', 'Сер. ціна оренди', 'Avg Rent Price', 'Średnia cena wynajmu'),
  ('average_salary', 'Середня зарплата', 'Average salary', 'Średnie wynagrodzenie'),
  ('average_sale_price_sqm', 'Ціна продажу за м²', 'Sale price per m²', 'Cena sprzedaży za m²'),
  ('banks_atms_count', 'Банки та банкомати', 'Banks and ATMs', 'Banki i bankomaty'),
  ('beauty_salons_count', 'Салони краси', 'Beauty salons', 'Salony urody'),
  ('bike_rental_stations_count', 'Прокат велосипедів', 'Bike rental stations', 'Stacje rowerów miejskich'),
  ('bus_stops_count', 'Автобусні зупинки', 'Bus stops', 'Przystanki autobusowe'),
  ('cafes_restaurants_count', 'Кафе та ресторани', 'Cafés and restaurants', 'Kawiarnie i restauracje'),
  ('cctv_count', 'Камери спостереження', 'Surveillance cameras', 'Kamery monitoringu'),
  ('churches_count', 'Культові споруди', 'Places of worship', 'Miejsca kultu'),
  ('cinemas_count', 'Кінотеатри', 'Cinemas', 'Kina'),
  ('city_population', 'Населення міста', 'City population', 'Ludność miasta'),
  ('clinics_count', 'Клініки', 'Clinics', 'Przychodnie'),
  ('coworking_spaces_count', 'Коворкінги', 'Coworking spaces', 'Przestrzenie coworkingowe'),
  ('district_area_sqm', 'Площа району', 'District area', 'Powierzchnia dzielnicy'),
  ('ev_charging_stations_count', 'Зарядні станції', 'EV charging stations', 'Stacje ładowania pojazdów'),
  ('grocery_stores_count', 'Продуктові магазини', 'Grocery stores', 'Sklepy spożywcze'),
  ('gyms_count', 'Спортзали та фітнес', 'Gyms and fitness', 'Siłownie i fitness'),
  ('hospitals_count', 'Лікарні', 'Hospitals', 'Szpitale'),
  ('kindergartens_count', 'Дитячі садки', 'Kindergartens', 'Przedszkola'),
  ('libraries_count', 'Бібліотеки', 'Libraries', 'Biblioteki'),
  ('metro_stations_count', 'Станції метро', 'Metro stations', 'Stacje metra'),
  ('museums_count', 'Музеї та галереї', 'Museums and galleries', 'Muzea i galerie'),
  ('outdoor_gyms_count', 'Вуличні тренажери', 'Outdoor gyms', 'Siłownie plenerowe'),
  ('parcel_lockers_count', 'Поштомати', 'Parcel lockers', 'Automaty paczkowe'),
  ('parking_spots_count', 'Паркувальні місця', 'Parking spaces', 'Miejsca parkingowe'),
  ('parks_count', 'Парки', 'Parks', 'Parki'),
  ('pharmacies_count', 'Аптеки', 'Pharmacies', 'Apteki'),
  ('playgrounds_count', 'Дитячі майданчики', 'Playgrounds', 'Place zabaw'),
  ('police_stations_count', 'Поліцейські відділки', 'Police stations', 'Komisariaty policji'),
  ('population', 'Населення', 'Population', 'Populacja'),
  ('population_density', 'Щільність населення', 'Population density', 'Gęstość zaludnienia'),
  ('post_offices_count', 'Поштові відділення', 'Post offices', 'Urzędy pocztowe'),
  ('registered_population', 'Зареєстровані мешканці', 'Registered residents', 'Zameldowani mieszkańcy'),
  ('residential_area_sqm', 'Житлова площа', 'Residential area', 'Powierzchnia mieszkaniowa'),
  ('schools_count', 'Школи', 'Schools', 'Szkoły'),
  ('shopping_malls_count', 'Торгові центри', 'Shopping malls', 'Centra handlowe'),
  ('sports_facilities_count', 'Спортивні об’єкти', 'Sports facilities', 'Obiekty sportowe'),
  ('swimming_pools_count', 'Басейни', 'Swimming pools', 'Baseny'),
  ('theaters_count', 'Театри', 'Theatres', 'Teatry'),
  ('tram_stops_count', 'Трамвайні зупинки', 'Tram stops', 'Przystanki tramwajowe'),
  ('unemployment_rate', 'Рівень безробіття', 'Unemployment rate', 'Stopa bezrobocia'),
  ('universities_count', 'Університети', 'Universities', 'Uczelnie'),
  ('utilities_cost_per_sqm', 'Комунальні за м²', 'Utilities per m²', 'Media za m²'),
  ('vet_clinics_count', 'Ветеринарні клініки', 'Veterinary clinics', 'Przychodnie weterynaryjne')
) as n(code, uk, en, pl)
where f.field_code = n.code and f.labels = '{}';
-- A field created by hand and unknown to this list keeps the name it has in the admin panel.
update public.fields_config set labels = jsonb_build_object('uk', admin_label, 'en', admin_label, 'pl', admin_label) where labels = '{}';

create or replace function public.validate_district_field_column() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  -- The format of the code itself is checked by the table.
  if new.field_code !~ '^[a-z][a-z0-9_]*$' then return new; end if;
  if new.field_code in ('id','district_id','created_at','updated_at','last_updated','data_updated_at','is_active','data_source') then
    raise exception 'Reserved field code' using errcode = '23514';
  end if;
  if exists (select 1 from pg_catalog.pg_attribute where attrelid = 'public.district_filter_data'::regclass
    and attname = new.field_code and attnum > 0 and not attisdropped) then return new; end if;
  -- Names of other data that travels together with the metrics, and of calculated ratings.
  if length(new.field_code) > 50 or new.field_code ~ '_rating$' or new.field_code in ('name','city_id','is_available','district_name',
    'geojson','poi_data','photo_url','photo_preview_url','cities','district_filter_data') then
    raise exception 'Reserved field code' using errcode = '23514';
  end if;
  execute format('alter table public.district_filter_data add column %I %s', new.field_code,
    case new.data_type when 'integer' then 'integer' when 'boolean' then 'boolean' when 'text' then 'text' else 'numeric' end);
  notify pgrst, 'reload schema';
  return new;
end $$;
revoke all on function public.validate_district_field_column() from public, anon, authenticated;

insert into public.translations as t(translation_key, uk, en, pl) values
  ('common.fields.museums_count', 'Музеї та галереї', 'Museums and galleries', 'Muzea i galerie'),
  ('common.fields.theaters_count', 'Театри', 'Theatres', 'Teatry'),
  ('common.fields.cinemas_count', 'Кінотеатри', 'Cinemas', 'Kina'),
  ('common.fields.swimming_pools_count', 'Басейни', 'Swimming pools', 'Baseny'),
  ('common.fields.gyms_count', 'Спортзали та фітнес', 'Gyms and fitness', 'Siłownie i fitness'),
  ('common.fields.city_population', 'Населення міста', 'City population', 'Ludność miasta'),
  ('common.fields.registered_population', 'Зареєстровані мешканці', 'Registered residents', 'Zameldowani mieszkańcy'),
  ('common.fields.average_sale_price_sqm', 'Ціна продажу за м²', 'Sale price per m²', 'Cena sprzedaży za m²'),
  ('common.fields.average_salary', 'Середня зарплата', 'Average salary', 'Średnie wynagrodzenie'),
  ('common.fields.unemployment_rate', 'Рівень безробіття', 'Unemployment rate', 'Stopa bezrobocia'),
  ('common.fields.utilities_cost_per_sqm', 'Комунальні за м²', 'Utilities per m²', 'Media za m²'),
  ('groups.demographics', 'Населення', 'Population', 'Ludność'),
  ('admin_fields.modal.site_names', 'Назва на сайті', 'Name on the site', 'Nazwa na stronie'),
  ('admin_fields.modal.site_names_hint', 'Її бачать відвідувачі в картці району, фільтрах і порівнянні. Зміни з''являються одразу, без випуску сайту.', 'Visitors see it on the district card, in filters and in comparison. Changes appear at once, without a site release.', 'Widzą ją odwiedzający w karcie dzielnicy, filtrach i porównaniu. Zmiany widać od razu, bez wydania strony.')
on conflict (translation_key) do update set uk = excluded.uk, en = excluded.en, pl = excluded.pl;
