import { GUEST_LIMITS } from '../../../shared/planRules.ts';
import { districtPhotoFields, firstRow } from '../_shared/districtPhoto.ts';
import { matchesDistrictFilters, prepareDistrictFilters } from '../_shared/districtSearch.ts';
import { serveJson } from '../_shared/http.ts';
import { collectPages } from '../_shared/pagination.ts';
import { readJsonObject, RequestError } from '../_shared/request.ts';
import { getDistrictDataClient, getFieldsConfig, getUserAccess, stripRestrictedFields } from '../_shared/security.ts';

const MAX_IDS = 500;

async function readSearch(req: Request) {
  const query = Object.fromEntries(new URL(req.url).searchParams);
  // Search filters can be long, so they do not share the default request limit.
  const body = req.method === 'POST' ? await readJsonObject(req, 65_536, true) : {};
  const pick = (key: string) => body[key] || query[key] || '';
  const ids = String(pick('ids')).split(',').filter(Boolean);
  if (ids.length > MAX_IDS) throw new RequestError('Too many districts');

  let filters = pick('filters') || {};
  if (typeof filters === 'string') {
    try { filters = JSON.parse(filters); } catch { throw new RequestError('Invalid search filters'); }
  }
  // `true` asks for metrics without any filter.
  if (filters === true) filters = {};
  return { ids, filters, country: String(pick('country')), city: String(pick('city')), includeTotals: body.includeTotals === true };
}

serveJson(async req => {
  const { ids, filters, country, city, includeTotals } = await readSearch(req);
  const supabase = getDistrictDataClient();
  const [access, fieldsConfig] = await Promise.all([getUserAccess(req), getFieldsConfig()]);
  const searchFilters = prepareDistrictFilters(filters, fieldsConfig, access);
  if (!ids.length && (!country || !city)) throw new RequestError('Params required: ids OR (country, city)');

  // Popularity determines ordering only, never the city membership.
  const loadOrder = async (): Promise<string[]> => {
    if (ids.length) return ids;
    const { data } = await supabase.rpc('get_popular_district_ids', { city_name: city, country_name: country });
    return (data ?? []).map((item: { id: string }) => item.id);
  };
  const [order, districts] = await Promise.all([loadOrder(), collectPages(async (offset, size) => {
    const query = supabase.from('districts').select(`
      id, name, is_available, updated_at,
      district_photos(photo_url, is_main, description, author, license, license_url, source_url),
      cities!inner(name, is_available, data_state, countries!inner(name)),
      district_filter_data(*)
    `).eq('is_available', true).eq('cities.is_available', true);
    const scoped = ids.length ? query.in('id', ids) : query.eq('cities.name', city).eq('cities.countries.name', country);
    const { data, error } = await scoped.order('id').range(offset, offset + size - 1);
    if (error) throw error;
    return data ?? [];
  })]);

  const result = districts.map(district => {
    const raw = firstRow(district.district_filter_data);
    const metrics = raw && { ...raw };
    stripRestrictedFields(metrics, fieldsConfig, access);
    return {
      id: district.id,
      name: district.name,
      city: district.cities?.name,
      country: district.cities?.countries?.name,
      available: district.is_available,
      populationEstimated: Boolean(raw) && !(Number(raw?.registered_population) > 0),
      verified: district.cities?.data_state === 'verified',
      ...districtPhotoFields(district),
      updated_at: metrics?.data_updated_at || metrics?.last_updated || district.updated_at,
      ...(metrics && { filterData: metrics }),
    };
  }).filter(district => matchesDistrictFilters(district.filterData ?? null, searchFilters));

  const position = new Map(order.map((id, index) => [id, index]));
  const rank = (id: string) => position.get(id) ?? order.length;
  result.sort((a, b) => rank(a.id) - rank(b.id) || a.name.localeCompare(b.name));

  const visible = access.isGuest ? result.slice(0, GUEST_LIMITS.districts) : result;
  return includeTotals ? { districts: visible, total: result.length, originalTotal: districts.length } : visible;
}, { methods: ['GET', 'POST'], unavailable: 'District search unavailable' });
