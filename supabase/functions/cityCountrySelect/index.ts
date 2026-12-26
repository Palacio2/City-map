import { cityOutline } from '../_shared/cityOutline.ts';
import { errorDetails } from '../_shared/errorDetails.ts';
import { serveJson } from '../_shared/http.ts';
import { RequestError } from '../_shared/request.ts';
import { getDistrictDataClient, getPublicClient } from '../_shared/security.ts';

const pathValue = (path: string, segment: string) => {
  const value = path.split(segment)[1];
  try { return value ? decodeURIComponent(value).trim() : ''; }
  catch { throw new RequestError('Invalid country'); }
};

async function countries() {
  const { data, error } = await getPublicClient().from('countries').select('name, is_available').order('name');
  if (error) throw error;
  return data;
}

async function cities(country: string) {
  const { data, error } = await getPublicClient().from('cities').select('name, is_available, countries!inner(name)')
    .eq('countries.name', country).order('name');
  if (error) throw error;
  return data.map(({ name, is_available }) => ({ name, is_available }));
}

/** Drawing takes up to a fifth of a second for a large city, so one request draws only a few. */
const DRAWN_AT_ONCE = 2;

/** The shape of a new city, kept for the next visitors. Without it the card shows a letter, so a failure stops nothing. */
async function drawOutline(cityId: string): Promise<string | null> {
  const db = getDistrictDataClient();
  try {
    const { data, error } = await db.from('district_geo_data').select('geojson, districts!inner(city_id)').eq('districts.city_id', cityId);
    if (error) throw error;
    let path = '';
    try { path = cityOutline(data.map(({ geojson }) => geojson)) ?? ''; }
    catch (reason) { console.error('City outline', cityId, errorDetails(reason)); }
    const { error: notSaved } = await db.from('city_outlines').upsert({ city_id: cityId, path });
    if (notSaved) throw notSaved;
    return path;
  } catch (reason) {
    console.error('City outline', cityId, errorDetails(reason));
    return null;
  }
}

async function popularCities(country: string) {
  // Visits belong to users, so only the server reads this summary of them.
  let query = getDistrictDataClient().from('popular_cities_view').select('*')
    .order('total_visits', { ascending: false })
    .order('districts_count', { ascending: false })
    .order('city_name', { ascending: true })
    .limit(6);
  if (country) query = query.eq('country_name', country);
  const { data, error } = await query;
  if (error) throw error;
  const missing = data.flatMap(({ city_id, outline }) => city_id && outline === null ? [city_id] : []).slice(0, DRAWN_AT_ONCE);
  const drawn = new Map(await Promise.all(missing.map(async id => [id, await drawOutline(id)] as const)));
  return data.map(row => ({
    id: `${row.country_name}_${row.city_name}`,
    city: row.city_name,
    country: row.country_name,
    is_available: row.is_available,
    districtsCount: row.districts_count,
    visits: row.total_visits,
    outline: row.outline || drawn.get(row.city_id ?? '') || null,
  }));
}

serveJson(async req => {
  const { pathname, searchParams } = new URL(req.url);
  if (pathname.endsWith('/countries')) return countries();
  if (pathname.includes('/popular-cities')) return popularCities(searchParams.get('country') || pathValue(pathname, '/popular-cities/'));
  if (pathname.includes('/cities/')) return cities(pathValue(pathname, '/cities/'));
  throw new RequestError('Not found', 404);
}, { methods: ['GET', 'POST'], unavailable: 'Locations unavailable' });
