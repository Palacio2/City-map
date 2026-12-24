import { requireAction } from '../../../shared/authorization.ts';
import { rows, serveAdmin } from '../_shared/admin.ts';
import { firstRow } from '../_shared/districtPhoto.ts';

serveAdmin(async ({ access }) => {
  requireAction(access, 'map', 'manual', 'parser', 'comments');
  let query = access.supabaseAdmin.from('cities').select('id, name, country_id, countries(name)');
  if (!access.isSuperAdmin) {
    if (!access.assignedCities.length) return { cities: [] };
    query = query.in('id', access.assignedCities);
  }
  return { cities: (await rows(query) ?? []).map(({ countries, ...city }) => ({
    ...city, countryName: firstRow<{ name: string }>(countries)?.name || 'Unknown',
  })) };
}, { unavailable: 'Cities unavailable' });
