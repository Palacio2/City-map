import { requireAction, requireCity } from '../../../shared/authorization.ts';
import { objectValue, requiredId, rows, serveAdmin, type AdminAccess } from '../_shared/admin.ts';
import type { JsonObject } from '../_shared/dbTypes.ts';
import { districtPhotoPath, signDistrictPhoto, withSmallCopies } from '../_shared/districtPhoto.ts';
import { RequestError } from '../_shared/request.ts';

const PHOTO_SECONDS = 900;
// Read-only or handled separately: never sent on as metrics.
const NOT_METRICS = ['photo_preview_url', 'id', 'district_id', 'city_id', 'created_at', 'updated_at', 'data_updated_at', 'last_updated', 'cities'];

function parsed(value: unknown) {
  if (typeof value !== 'string') return value;
  try { return JSON.parse(value); } catch { return value; }
}

const withoutUndefined = (value: JsonObject): JsonObject =>
  Object.fromEntries(Object.entries(value).filter(([, item]) => item !== undefined));

function bundleRow(districtId: string, payload: JsonObject) {
  const { name, is_available, geojson, poi_data, photo_url, ...rest } = payload;
  const metrics = Object.fromEntries(Object.entries(rest).filter(([key]) => !NOT_METRICS.includes(key)));
  const parts = {
    base: withoutUndefined({ name, is_available }),
    geo: withoutUndefined({ geojson, poi_data }),
    photo: photo_url ? { photo_url } : {},
    metrics,
  };
  const filled: { [Part in keyof typeof parts]?: JsonObject } = Object.fromEntries(Object.entries(parts).filter(([, part]) => Object.keys(part).length));
  return { district_id: districtId, ...filled };
}

/** A district shows one photo, so earlier uploads are only taking space. A failure here does not undo the save. */
async function removeOldPhotos(db: AdminAccess['supabaseAdmin'], districtId: string, photoUrl: unknown) {
  const current = districtPhotoPath(photoUrl, districtId);
  if (!current) return;
  const bucket = db.storage.from('district-photos');
  const { data } = await bucket.list('', { search: districtId, limit: 100 });
  const old = (data ?? []).map(file => file.name).filter(name => name !== current && districtPhotoPath(name, districtId));
  if (old.length) await bucket.remove(withSmallCopies(old));
}

serveAdmin(async ({ access, body }) => {
  const { supabaseAdmin, user } = access;
  const { action, payload } = body;
  const districtId = requiredId(body.districtId, 'districtId');
  const district = await rows(supabaseAdmin.from('districts').select('*').eq('id', districtId).maybeSingle());
  if (!district) throw new RequestError('Район не знайдено', 404);
  requireCity(access, district.city_id);

  if (action === 'save') {
    requireAction(access, 'manual.save', 'parser.run_offline');
    const row = bundleRow(districtId, objectValue(payload));
    if ('geo' in row) requireAction(access, 'manual.gis', 'parser.run_offline');
    await rows(supabaseAdmin.rpc('save_district_bundle', { p_actor: user.id, p_rows: [row] }));
    if (row.photo) await removeOldPhotos(supabaseAdmin, districtId, row.photo.photo_url).catch(() => console.warn('Old district photos were not removed'));
    return { success: true };
  }

  if (action !== 'get' && action !== 'get_photo') throw new RequestError('Unknown action');
  requireAction(access, 'manual', 'parser', 'map');
  const readPhoto = () => supabaseAdmin.from('district_photos').select('photo_url, is_main').eq('district_id', districtId)
    .order('is_main', { ascending: false, nullsFirst: false }).limit(1).maybeSingle();
  if (action === 'get_photo') {
    const { data: photo } = await readPhoto();
    return { data: await signDistrictPhoto(supabaseAdmin, photo?.photo_url, districtId, PHOTO_SECONDS) };
  }

  // An empty form for a district that has data could be saved over that data, so a failed read is an error.
  const [metrics, geometry, { data: photo }] = await Promise.all([
    rows(supabaseAdmin.from('district_filter_data').select('*').eq('district_id', districtId).maybeSingle()),
    rows(supabaseAdmin.from('district_geo_data').select('*').eq('district_id', districtId).maybeSingle()),
    readPhoto(),
  ]);
  // The form saves its photo as the main one, so it must not pick another photo on its own.
  const mainPhoto = photo?.is_main ? photo.photo_url : null;
  return { data: {
    ...district,
    ...metrics,
    district_id: districtId,
    geojson: parsed(geometry?.geojson),
    poi_data: parsed(geometry?.poi_data),
    photo_url: mainPhoto || null,
    photo_preview_url: await signDistrictPhoto(supabaseAdmin, mainPhoto, districtId, PHOTO_SECONDS),
  } };
}, { maxBytes: 10_485_760, unavailable: 'District unavailable' });
