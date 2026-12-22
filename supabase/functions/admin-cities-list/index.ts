import { requireAction } from '../../../shared/authorization.js';
import { rows, serveAdmin } from '../_shared/admin.ts';
import { firstRow } from '../_shared/districtPhoto.ts';

const MAP_TABS = ['map', 'manual', 'parser'];

serveAdmin(async ({ access, body }) => {
  const mapMode = body.mapMode === true;
  requireAction(access, ...MAP_TABS, ...(mapMode ? [] : ['comments', 'users.assign_cities']));

  let query = access.supabaseAdmin.from('cities').select('id, name, country_id, countries(name)');
  if (!access.isSuperAdmin && (mapMode || !access.hasTab('users.assign_cities'))) {
    if (!access.assignedCities.length) return { cities: [] };
    query = query.in('id', access.assignedCities);
  }
  return { cities: (await rows(query) ?? []).map(({ countries, ...city }) => ({
    ...city, countryName: firstRow<{ name: string }>(countries)?.name || 'Unknown',
  })) };
}, { unavailable: 'Cities unavailable' });
