import { hasAction, requireAction, requireCity } from '../../../shared/authorization.ts';
import { requiredId, rows, serveAdmin, type AdminAccess } from '../_shared/admin.ts';
import { RequestError } from '../_shared/request.ts';

async function listCountries(access: AdminAccess) {
  const { supabaseAdmin, assignedCities } = access;
  let query = supabaseAdmin.from('countries').select('*').order('name');
  if (!hasAction(access, 'manual.create.country')) {
    if (!assignedCities.length) return [];
    const cities = await rows(supabaseAdmin.from('cities').select('country_id').in('id', assignedCities)) ?? [];
    query = query.in('id', [...new Set(cities.map(city => city.country_id))]);
  }
  return rows(query);
}

function listCities({ supabaseAdmin, isSuperAdmin, assignedCities }: AdminAccess, countryId: string) {
  const query = supabaseAdmin.from('cities').select('*').eq('country_id', countryId).order('name');
  if (isSuperAdmin) return rows(query);
  return assignedCities.length ? rows(query.in('id', assignedCities)) : [];
}

serveAdmin(async ({ access, body: { action, countryId, cityId } }) => {
  requireAction(access, 'manual', 'parser', 'map');
  switch (action) {
    case 'get_countries': return { data: await listCountries(access) };
    case 'get_cities': return { data: await listCities(access, requiredId(countryId, 'countryId')) };
    case 'get_districts':
      requireCity(access, cityId);
      return { data: await rows(access.supabaseAdmin.from('districts').select('*').eq('city_id', String(cityId)).order('name')) };
    default: throw new RequestError('Unknown action');
  }
}, { unavailable: 'Geography unavailable' });
