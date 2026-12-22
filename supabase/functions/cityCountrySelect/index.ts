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
  return data.map(row => ({
    id: `${row.country_name}_${row.city_name}`,
    city: row.city_name,
    country: row.country_name,
    is_available: row.is_available,
    districtsCount: row.districts_count,
    visits: row.total_visits,
  }));
}

serveJson(async req => {
  const { pathname, searchParams } = new URL(req.url);
  if (pathname.endsWith('/countries')) return countries();
  if (pathname.includes('/popular-cities')) return popularCities(searchParams.get('country') || pathValue(pathname, '/popular-cities/'));
  if (pathname.includes('/cities/')) return cities(pathValue(pathname, '/cities/'));
  throw new RequestError('Not found', 404);
}, { methods: ['GET', 'POST'], unavailable: 'Locations unavailable' });
