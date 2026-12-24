-- The source of a field is kept only in source_type, under the names that the admin form offers.
update public.fields_config set source_type = 'osm' where source_type = 'osm_pbf';
update public.fields_config set data_type = 'numeric' where data_type in ('number', 'float');
update public.fields_config set parser_config = parser_config - 'source'
  where jsonb_typeof(parser_config) = 'object' and parser_config ? 'source';
update public.fields_config set source_type = 'calculated' where field_code = 'population_density';

-- Search rules checked against OpenStreetMap of Kraków, Bydgoszcz and Katowice on 2026-12-24:
-- no private objects, no other institutions under the same tag, one place counted once (merge_m, metres).
-- Values: * is anything, ~a|b contains a or b, ~a|b!c the same but without c.
update public.fields_config f set parser_config = r.config
from (values
  ('kindergartens_count', '{"osm":{"operator":"OR","filters":[{"key":"amenity","value":"kindergarten"}],"exclude":[{"key":"nursery","value":"only"},{"key":"name","value":"~żłob|klub malucha!przedszk"}]}}'::jsonb),
  ('schools_count', '{"osm":{"operator":"OR","filters":[{"key":"amenity","value":"school"}],"exclude":[{"key":"name","value":"~szkoła językowa|szkoła języków|nauki jazdy|tańca|policealn|dla dorosłych|zaoczn|warsztaty szkolne|bursa dla"}]}}'::jsonb),
  ('universities_count', '{"osm":{"operator":"OR","filters":[{"key":"amenity","value":"university"}],"exclude":[{"key":"building","value":"dormitory"}],"merge_m":150}}'::jsonb),
  ('hospitals_count', '{"osm":{"operator":"OR","filters":[{"key":"amenity","value":"hospital"}],"exclude":[{"key":"name","value":"~krwiodaw|hospicjum|sue ryder|ośrodek zdrowia"}],"merge_m":100}}'::jsonb),
  ('clinics_count', '{"osm":{"operator":"OR","filters":[{"key":"amenity","value":"clinic"},{"key":"amenity","value":"doctors"}]}}'::jsonb),
  ('theaters_count', '{"osm":{"operator":"OR","filters":[{"key":"amenity","value":"theatre"}],"merge_m":50}}'::jsonb),
  ('playgrounds_count', '{"osm":{"operator":"OR","filters":[{"key":"leisure","value":"playground"}],"exclude":[{"key":"access","value":"private"},{"key":"access","value":"no"}]}}'::jsonb),
  ('sports_facilities_count', '{"osm":{"operator":"OR","filters":[{"key":"leisure","value":"sports_centre"},{"key":"leisure","value":"stadium"},{"key":"leisure","value":"pitch"},{"key":"leisure","value":"sports_hall"}],"exclude":[{"key":"access","value":"private"},{"key":"access","value":"no"},{"key":"sport","value":"table_tennis"}]}}'::jsonb),
  ('gyms_count', '{"osm":{"operator":"OR","filters":[{"key":"leisure","value":"fitness_centre"},{"key":"leisure","value":"gym"}],"exclude":[{"key":"access","value":"private"},{"key":"access","value":"no"}]}}'::jsonb),
  ('swimming_pools_count', '{"osm":{"operator":"OR","filters":[{"key":"leisure","value":"swimming_pool"},{"key":"sport","value":"swimming"}],"exclude":[{"key":"access","value":"private"},{"key":"access","value":"no"},{"key":"shop","value":"*"},{"key":"club","value":"*"}],"merge_m":150}}'::jsonb),
  ('outdoor_gyms_count', '{"osm":{"operator":"OR","filters":[{"key":"leisure","value":"fitness_station"}],"exclude":[{"key":"access","value":"private"},{"key":"access","value":"no"}],"merge_m":50}}'::jsonb),
  ('shopping_malls_count', '{"osm":{"operator":"OR","filters":[{"key":"shop","value":"mall"}],"merge_m":150}}'::jsonb),
  ('banks_atms_count', '{"osm":{"operator":"OR","filters":[{"key":"amenity","value":"atm"},{"key":"amenity","value":"bank"}]}}'::jsonb),
  ('parking_spots_count', '{"osm":{"operator":"OR","filters":[{"key":"amenity","value":"parking"}],"exclude":[{"key":"access","value":"private"},{"key":"access","value":"no"},{"key":"access","value":"permit"},{"key":"access","value":"employees"},{"key":"access","value":"military"}]}}'::jsonb),
  ('ev_charging_stations_count', '{"osm":{"operator":"OR","filters":[{"key":"amenity","value":"charging_station"}],"exclude":[{"key":"access","value":"private"},{"key":"access","value":"no"},{"key":"bus","value":"yes"},{"key":"name","value":"~pantograf"}],"merge_m":40}}'::jsonb),
  ('police_stations_count', '{"osm":{"operator":"OR","filters":[{"key":"amenity","value":"police"}],"exclude":[{"key":"name","value":"~straż miejska|straży miejskiej|ochrony kolei|bezpieczeństwa wewn|transportu drogowego|punkt przyjęć"}]}}'::jsonb),
  ('cctv_count', '{"osm":{"operator":"OR","filters":[{"key":"man_made","value":"surveillance"}],"exclude":[{"key":"surveillance:type","value":"ALPR"},{"key":"surveillance:type","value":"fake"},{"key":"surveillance","value":"indoor"}]}}'::jsonb)
) as r(code, config)
where f.field_code = r.code;

update public.fields_config f set labels = jsonb_build_object('uk', n.uk, 'en', n.en, 'pl', n.pl), admin_label = n.uk
from (values
  ('clinics_count', 'Поліклініки та лікарі', 'Clinics and doctors', 'Przychodnie i gabinety lekarskie'),
  ('parking_spots_count', 'Парковки', 'Car parks', 'Parkingi'),
  ('residential_area_sqm', 'Площа житлових будинків', 'Residential buildings area', 'Powierzchnia budynków mieszkalnych')
) as n(code, uk, en, pl)
where f.field_code = n.code;
update public.fields_config set admin_label = 'Банки та банкомати' where field_code = 'banks_atms_count';

-- No source publishes utility costs per district, and the field has never had a value.
update public.fields_config f set is_active = false where f.field_code = 'utilities_cost_per_sqm'
  and not exists (select 1 from public.district_filter_data where utilities_cost_per_sqm > 0);

-- Sale prices come from the state register RCN; the parser never reads this rule.
update public.scraper_rules set is_active = false where platform = 'otodom' and type = 'sale';

-- Map outlines of some districts are wider than the official ones. The area published by the city wins
-- over the area of the outline, as registered residents do over the estimate.
alter table public.district_filter_data add column if not exists official_area_sqm integer;
insert into public.fields_config(field_code, admin_label, labels, icon, ui_group, data_type, ui_component, source_type, parser_config,
    is_active, is_premium, is_realtor_only, is_visible_form, is_visible_table, sort_order)
  select 'official_area_sqm', 'Офіційна площа району, кв.м (дані мерії)',
    '{"uk":"Офіційна площа району","en":"Official district area","pl":"Oficjalna powierzchnia dzielnicy"}'::jsonb,
    '📐', 'demographics', 'integer', 'input_number', 'manual', '{}'::jsonb, true, false, false, true, true, 94
  where not exists (select 1 from public.fields_config where field_code = 'official_area_sqm');

-- Runs before release_derive_density: triggers of one table fire in alphabetical order.
create or replace function public.apply_official_area() returns trigger
  language plpgsql set search_path to '' as $function$
begin
  if new.official_area_sqm > 0 then new.district_area_sqm := new.official_area_sqm; end if;
  return new;
end $function$;
revoke all on function public.apply_official_area() from public, anon, authenticated;
drop trigger if exists release_apply_official_area on public.district_filter_data;
create trigger release_apply_official_area before insert or update on public.district_filter_data
  for each row execute function public.apply_official_area();

delete from public.translations where translation_key in ('admin_scraper.modal.price_regex', 'admin_scraper.modal.selector',
  'admin_scraper.modal.sqm_regex', 'admin_scraper.modal.min_sqm', 'admin_scraper.modal.max_sqm');
insert into public.translations as t(translation_key, uk, en, pl) values
  ('common.fields.clinics_count', 'Поліклініки та лікарі', 'Clinics and doctors', 'Przychodnie i gabinety lekarskie'),
  ('common.fields.parking_spots_count', 'Парковки', 'Car parks', 'Parkingi'),
  ('common.fields.residential_area_sqm', 'Площа житлових будинків', 'Residential buildings area', 'Powierzchnia budynków mieszkalnych'),
  ('admin_fields.options.calculated', 'Розраховується сайтом', 'Calculated by the site', 'Obliczane przez stronę'),
  ('admin_scraper.modal.sale_hint', 'Ціни продажу парсер бере з державного реєстру угод RCN, тому це правило не використовується.', 'Sale prices come from the state register of contracts (RCN), so this rule is not used.', 'Ceny sprzedaży pochodzą z państwowego rejestru cen (RCN), więc ta reguła nie jest używana.'),
  ('admin_scraper.modal.rent_hint', 'Оголошення з ціною поза цими межами парсер пропускає. Ціна району це медіана щонайменше 3 оголошень.', 'The parser skips listings priced outside these limits. The district price is the median of at least 3 listings.', 'Parser pomija oferty z ceną poza tymi granicami. Cena dzielnicy to mediana co najmniej 3 ofert.')
on conflict (translation_key) do update set uk = excluded.uk, en = excluded.en, pl = excluded.pl;
