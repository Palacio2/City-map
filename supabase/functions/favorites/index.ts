import { districtPhotoFields, firstRow } from '../_shared/districtPhoto.ts';
import { serveJson } from '../_shared/http.ts';
import { readJsonObject, RequestError } from '../_shared/request.ts';
import { getDistrictDataClient, getFieldsConfig, getUserAccess, requireUser, stripRestrictedFields } from '../_shared/security.ts';

async function listFavorites(req: Request, userId: string) {
  const [access, fields, { data, error }] = await Promise.all([
    getUserAccess(req),
    getFieldsConfig(),
    getDistrictDataClient().from('favorite_districts').select(`
      created_at,
      districts!inner (
        id, name, is_available,
        cities!inner (name, is_available, countries (name)),
        district_photos (photo_url, description, is_main),
        district_filter_data (*)
      )
    `).eq('user_id', userId).eq('districts.is_available', true).eq('districts.cities.is_available', true).order('created_at', { ascending: false }),
  ]);
  if (error) throw error;

  return (data ?? []).flatMap(favorite => {
    const district = firstRow<any>(favorite.districts);
    if (!district) return [];
    const metrics = firstRow<Record<string, unknown>>(district.district_filter_data);
    const filterData = metrics && { ...metrics };
    stripRestrictedFields(filterData, fields, access);
    return [{
      id: district.id,
      name: district.name,
      country: district.cities?.countries?.name || '',
      city: district.cities?.name || '',
      ...districtPhotoFields(district),
      filterData,
      addedAt: favorite.created_at,
    }];
  });
}

serveJson(async req => {
  const { user, db } = await requireUser(req);
  const action = new URL(req.url).pathname.split('/').pop();
  if (action === 'get') return { favorites: await listFavorites(req, user.id) };
  if (action !== 'add' && action !== 'remove') throw new RequestError('Невідома дія');

  const { districtId } = await readJsonObject(req);
  if (typeof districtId !== 'string' || !districtId) throw new RequestError('Не вказано districtId');
  const favorite = { user_id: user.id, district_id: districtId };
  const favorites = db.from('favorite_districts');
  const { error } = action === 'add' ? await favorites.insert(favorite) : await favorites.delete().match(favorite);
  // Adding a district twice is not a failure.
  if (error && !(action === 'add' && error.code === '23505')) throw error;
  return { success: true };
}, { methods: ['GET', 'POST'], unavailable: 'Favorites unavailable' });
