import { requireAction, requireCity, requireSuperAdmin } from '../../../shared/authorization.js';
import { objectValue, requiredId, rows, serveAdmin } from '../_shared/admin.ts';
import { RequestError } from '../_shared/request.ts';

serveAdmin(async ({ access, body: { action, payload } }) => {
  const { supabaseAdmin, user } = access;
  const input = objectValue(payload);
  switch (action) {
    case 'create_country': requireAction(access, 'manual.create.country'); break;
    case 'create_city': requireAction(access, 'manual.create.city'); break;
    case 'create_district': requireAction(access, 'manual.create.district'); requireCity(access, input.cityId); break;
    case 'create_districts': requireAction(access, 'manual.create.district', 'parser.create_districts'); requireCity(access, input.cityId); break;
    case 'import_geojson': requireAction(access, 'manual.gis', 'parser.import_geojson'); requireCity(access, input.cityId); break;
    case 'delete_country': requireSuperAdmin(access); break;
    case 'delete_city': requireAction(access, 'manual.delete'); requireCity(access, input.id); break;
    case 'delete_district': {
      requireAction(access, 'manual.delete', 'parser.delete_districts');
      const district = await rows(supabaseAdmin.from('districts').select('city_id').eq('id', requiredId(input.districtId, 'districtId')).maybeSingle());
      if (!district) throw new RequestError('District not found', 404);
      requireCity(access, district.city_id);
      break;
    }
    default: throw new RequestError('Unknown action');
  }
  // The database rechecks permissions and scope, mutates all affected tables,
  // assigns newly created cities, and writes audit in a single transaction.
  return await rows(supabaseAdmin.rpc('admin_geography_action', {
    p_actor: user.id, p_action: action, p_payload: input,
  })) ?? { success: true };
  // Boundaries of one city take 0.5-1.3 MB.
}, { maxBytes: 10_485_760, unavailable: 'Geography operation failed' });
