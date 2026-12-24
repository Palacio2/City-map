import { visiblePois } from '../_shared/fieldAccess.ts';
import { serveJson } from '../_shared/http.ts';
import { readJsonObject, RequestError } from '../_shared/request.ts';
import { getDistrictDataClient, getFieldsConfig, getUserAccess } from '../_shared/security.ts';

serveJson(async req => {
  const districtId = req.method === 'POST'
    ? (await readJsonObject(req, undefined, true)).districtId
    : new URL(req.url).searchParams.get('districtId');
  if (!districtId) throw new RequestError('districtId is required');

  const [{ data, error }, access, fields] = await Promise.all([
    getDistrictDataClient().from('district_geo_data')
      .select('geojson, poi_data, districts!inner(is_available, cities!inner(is_available))')
      .eq('district_id', String(districtId))
      .eq('districts.is_available', true)
      .eq('districts.cities.is_available', true)
      .maybeSingle(),
    getUserAccess(req),
    getFieldsConfig(),
  ]);
  if (error) throw error;
  return { geojson: data?.geojson ?? null, poi_data: visiblePois(data?.poi_data ?? [], fields, access) };
}, { methods: ['GET', 'POST'], unavailable: 'District map unavailable' });
