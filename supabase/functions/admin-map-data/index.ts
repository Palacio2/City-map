import { requireAction, requireCity } from '../../../shared/authorization.ts';
import { rows, serveAdmin } from '../_shared/admin.ts';
import { firstRow } from '../_shared/districtPhoto.ts';

type Geometry = { geojson: unknown; poi_data: unknown };

serveAdmin(async ({ access, body: { cityId } }) => {
  requireAction(access, 'map', 'manual', 'parser');
  requireCity(access, cityId);
  const districts = await rows(access.supabaseAdmin.from('districts')
    .select('id, name, is_available, district_geo_data (geojson, poi_data)').eq('city_id', String(cityId)));
  return { data: (districts ?? []).map(({ district_geo_data, ...district }) => {
    const geometry = firstRow<Geometry>(district_geo_data);
    return { ...district, geojson: geometry?.geojson || null, poi_data: geometry?.poi_data || null };
  }) };
}, { unavailable: 'Map data unavailable' });
