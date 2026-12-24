import { serveJson } from '../_shared/http.ts';
import { getDistrictDataClient, getFieldsConfig, getUserAccess, requireUser, stripRestrictedFields } from '../_shared/security.ts';
import { mapTrackedDistrict } from './mapper.ts';

serveJson(async req => {
  const { user } = await requireUser(req);
  const [access, fields, { data, error }] = await Promise.all([
    getUserAccess(req),
    getFieldsConfig(),
    getDistrictDataClient().from('user_tracked_districts').select(`
      id, country, city, district, district_id, created_at,
      districts!inner (
        updated_at, is_available, cities!inner (is_available),
        district_filter_data ( average_rent_price, average_sale_price_sqm, average_property_price )
      )
    `).eq('user_id', user.id).eq('districts.is_available', true)
      .eq('districts.cities.is_available', true).order('created_at', { ascending: false }),
  ]);
  if (error) throw error;
  return (data ?? []).map(item => mapTrackedDistrict(item, stats => {
    const visible = { ...stats };
    stripRestrictedFields(visible, fields, access);
    return visible;
  }));
}, { methods: ['GET', 'POST'], unavailable: 'Tracked districts unavailable' });
