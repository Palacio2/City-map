import { requireAction, requireCity, requireSuperAdmin } from '../../../shared/authorization.ts';
import { requiredId, rows, serveAdmin, type AdminAccess } from '../_shared/admin.ts';
import { withSmallCopies } from '../_shared/districtPhoto.ts';
import { RequestError } from '../_shared/request.ts';

const PHOTO_URL_SECONDS = 3600;

/** Photos the robot found and nobody has looked at yet, only of the cities this admin works with. */
function waitingPhotos({ supabaseAdmin, isSuperAdmin, assignedCities }: AdminAccess) {
  const query = supabaseAdmin.from('district_photo_candidates')
    .select('district_id, path, title, author, license, license_url, source_url, districts!inner(name, city_id, cities!inner(name))').eq('state', 'waiting').order('created_at').limit(1000);
  return rows(isSuperAdmin ? query : query.in('districts.city_id', assignedCities));
}

async function photosToCheck(access: AdminAccess) {
  const photos = await waitingPhotos(access) ?? [];
  if (photos.length === 0) return [];
  const signed = await rows(access.supabaseAdmin.storage.from('district-photos').createSignedUrls(photos.map(photo => photo.path ?? ''), PHOTO_URL_SECONDS));
  return photos.flatMap(({ districts: district, path: _path, ...photo }, index) => signed?.[index]?.signedUrl
    ? [{ ...photo, url: signed[index].signedUrl, district: district.name, city: district.cities.name }] : []);
}

async function decidePhotos({ supabaseAdmin, user }: AdminAccess, districtIds: unknown, approve: boolean) {
  if (!Array.isArray(districtIds) || districtIds.length === 0 || districtIds.length > 1000) throw new RequestError('Invalid districtIds');
  const unused = await rows(supabaseAdmin.rpc('decide_district_photos', { p_actor: user.id, p_districts: districtIds.map(id => requiredId(id, 'districtId')), p_approve: approve }));
  // The decision is already stored; a file that stays behind is closed and harms nobody.
  if (unused?.length) await supabaseAdmin.storage.from('district-photos').remove(withSmallCopies(unused));
  return { success: true };
}

async function overview(access: AdminAccess) {
  const { supabaseAdmin, isSuperAdmin, assignedCities } = access;
  let unverified = supabaseAdmin.from('cities').select('id, name, country_id, data_state').neq('data_state', 'verified').order('name');
  if (!isSuperAdmin) unverified = unverified.in('id', assignedCities);
  const [settings, queue, cities, photos] = await Promise.all([
    rows(supabaseAdmin.from('autopilot_settings').select('enabled').single()),
    rows(supabaseAdmin.from('autopilot_cities').select('name, state, error, problems, city_id').order('population', { ascending: false })),
    rows(unverified),
    waitingPhotos(access),
  ]);
  const problems = new Map((queue ?? []).map(item => [item.city_id, item.problems]));
  return {
    enabled: settings?.enabled === true,
    canSwitch: isSuperAdmin,
    waiting: (queue ?? []).filter(item => item.state === 'waiting').length,
    running: (queue ?? []).find(item => item.state === 'running')?.name ?? null,
    failed: isSuperAdmin ? (queue ?? []).filter(item => item.state === 'failed').map(({ name, error }) => ({ name, error })) : [],
    cities: (cities ?? []).map(city => ({ ...city, problems: problems.get(city.id) ?? [] })),
    photos: (photos ?? []).length,
  };
}

serveAdmin(async ({ access, body: { action, cityId, districtIds, enabled } }) => {
  const { supabaseAdmin, user } = access;
  requireAction(access, 'manual', 'parser');
  switch (action) {
    case 'overview': return await overview(access);
    case 'verify':
      requireAction(access, 'manual.save');
      requireCity(access, cityId);
      await rows(supabaseAdmin.rpc('verify_city', { p_actor: user.id, p_city: requiredId(cityId, 'cityId') }));
      return { success: true };
    case 'photos': return await photosToCheck(access);
    // The database checks that every district belongs to a city of this admin.
    case 'approve_photos':
    case 'reject_photos':
      requireAction(access, 'manual.save');
      return await decidePhotos(access, districtIds, action === 'approve_photos');
    case 'set_enabled':
      requireSuperAdmin(access);
      if (typeof enabled !== 'boolean') throw new RequestError('Invalid enabled');
      await rows(supabaseAdmin.rpc('set_autopilot_enabled', { p_actor: user.id, p_enabled: enabled }));
      return { success: true };
    default: throw new RequestError('Unknown action');
  }
}, { unavailable: 'Autopilot unavailable' });
