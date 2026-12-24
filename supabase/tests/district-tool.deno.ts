import { SAFETY_RATING_ENABLED } from '../../shared/siteConfig.ts';
import { analyzeDistrictsTool, findCity, districtToolFilters, districtToolData, rankDistricts } from '../functions/gemini-chat/districtTool.ts';
import { visibleFields, type FieldRule } from '../functions/_shared/fieldAccess.ts';
const fields: FieldRule[] = [
  { field_code: 'average_rent_price', is_active: true, is_premium: true, is_realtor_only: false },
  { field_code: 'metro_stations_count', is_active: true, is_premium: false, is_realtor_only: false },
];
const free = { isFree: true, isPremium: false, isRealtor: false };
const premium = { isFree: false, isPremium: true, isRealtor: false };
function rejects(fn: () => unknown) { try { fn(); } catch { return; } throw new Error('Expected rejection'); }
Deno.test('AI cannot infer hidden, unknown or inactive fields through predicates', () => {
  rejects(() => districtToolFilters({ city: 'City', max_rent: 100 }, fields, free));
  rejects(() => districtToolFilters({ city: 'City', min_safety: 5 }, fields, premium));
  rejects(() => districtToolFilters({ city: 'City', max_rent: 0 }, [{ ...fields[0], is_active: false }], premium));
});
Deno.test('AI validates model-generated limits and values, including zero', () => {
  for (const args of [{ city: '' }, { city: '*' , limit: 10000 }, { city: 'City', limit: -1 },
    { city: 'City', max_rent: '100' }, { city: 'City', needs_metro: 'yes' }, { city: 'City', max_rent: Infinity }]) {
    rejects(() => districtToolFilters(args, fields, premium));
  }
  const criteria = districtToolFilters({ city: ' City ', max_rent: 0, needs_metro: true }, fields, premium);
  if (criteria.city !== 'City' || criteria.limit !== 5 || criteria.filters.length !== 2) throw new Error('Bad criteria');
});
Deno.test('AI tool only sends entitled fields to the model, for object and array relations', () => {
  for (const relation of [{ average_rent_price: 777, metro_stations_count: 2, secret: 999 },
    [{ average_rent_price: 777, metro_stations_count: 2, secret: 999 }]]) {
    const rows = [{ name: 'District', district_filter_data: relation }];
    const output = JSON.stringify(districtToolData(rows, fields, free));
    if (output.includes('777') || output.includes('999') || !output.includes('metro_stations_count')) throw new Error('Leaked fields');
    if (!JSON.stringify(districtToolData(rows, fields, premium)).includes('777')) throw new Error('Missing entitled data');
  }
});
Deno.test('AI gets the best matches in a stable order, whatever the order of rows', () => {
  const rows = [['C', 900, 5], ['A', 700, 9], ['B', 700, 1]].map(([name, average_rent_price, safety_rating]) =>
    ({ name, cities: null, district_filter_data: { average_rent_price, safety_rating } }));
  const names = (filters: { column: string; operator: string }[], input = rows) => rankDistricts(input as never, filters).districts.map(row => row.name).join('');
  const cheap = [{ column: 'average_rent_price', operator: 'lte' }];
  if (names(cheap) !== 'ABC' || names(cheap, rows.toReversed()) !== 'ABC') throw new Error('Unstable order');
  if (names([{ column: 'metro_stations_count', operator: 'gt' }, { column: 'safety_rating', operator: 'gte' }]) !== 'ACB') throw new Error('Not the safest first');
  if (names([]) !== 'ACB') throw new Error('Not the best rated first');
});
Deno.test('AI is told the exact city names and a near spelling still finds the city', () => {
  const cities = ['Bydgoszcz', 'Katowice', 'Kraków', 'Łódź'];
  if (JSON.stringify(analyzeDistrictsTool(cities).parameters.properties.city).includes('"enum":["Bydgoszcz","Katowice","Kraków","Łódź"]') !== true) throw new Error('Names are missing');
  if ('enum' in analyzeDistrictsTool([]).parameters.properties.city) throw new Error('An empty list is refused by the provider');
  for (const [written, name] of [['Bydgoszcz', 'Bydgoszcz'], [' bydgoszcz ', 'Bydgoszcz'], ['Krakow', 'Kraków'], ['KRAKÓW', 'Kraków'], ['lodz', 'Łódź'],
    ['Бидгощ', undefined], ['Київ', undefined]]) {
    if (findCity(written as string, cities) !== name) throw new Error(`Wrong city for ${written}`);
  }
});
Deno.test('AI can filter by a rating when the fields it is made of are readable', () => {
  const stops: FieldRule = { field_code: 'bus_stops_count', ui_group: 'transport', is_active: true, is_premium: true, is_realtor_only: false };
  if (districtToolFilters({ city: 'City', min_transport: 5 }, [stops], premium).filters[0]?.column !== 'transport_rating') throw new Error('Rating is refused');
  rejects(() => districtToolFilters({ city: 'City', min_transport: 5 }, [stops], free));
});
Deno.test('a hidden safety rating reaches neither the site nor the AI, but the counts do', () => {
  const cameras: FieldRule = { field_code: 'cctv_count', ui_group: 'security', is_active: true, is_premium: false, is_realtor_only: false };
  const shown = visibleFields({ cctv_count: 30, safety_rating: 2.7, security_rating: 9.4 }, [cameras], premium);
  const expected = SAFETY_RATING_ENABLED ? 'cctv_count,safety_rating' : 'cctv_count';
  if (Object.keys(shown).join() !== expected) throw new Error('Wrong safety data');
  if ('min_safety' in analyzeDistrictsTool(['City']).parameters.properties !== SAFETY_RATING_ENABLED) throw new Error('Wrong tool');
  if (!SAFETY_RATING_ENABLED) rejects(() => districtToolFilters({ city: 'City', min_safety: 5 }, [cameras], premium));
});
