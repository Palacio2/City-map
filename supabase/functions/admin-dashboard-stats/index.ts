import { requireAction } from '../../../shared/authorization.ts';
import { rows, serveAdmin, type AdminAccess } from '../_shared/admin.ts';
import { firstRow } from '../_shared/districtPhoto.ts';
import { collectPages } from '../_shared/pagination.ts';

const MAX_DAYS = 90;
const OUTDATED_MONTHS = 6;

interface DistrictRow {
  id: string; name: string; is_available: boolean; updated_at: string | null; city_id: string;
  cities: { name: string; country_id: string } | null;
  district_filter_data: Dates | Dates[] | null;
  district_photos: unknown[] | object | null;
  district_geo_data: unknown[] | object | null;
}
interface Dates { data_updated_at: string | null; last_updated: string | null }

/** Geometry takes megabytes per city, so only its presence is requested. */
function loadDistricts({ supabaseAdmin, isSuperAdmin, assignedCities }: AdminAccess) {
  if (!isSuperAdmin && !assignedCities.length) return [];
  return collectPages<DistrictRow>(async (offset, size) => {
    let query = supabaseAdmin.from('districts').select(`
      id, name, is_available, updated_at, city_id, cities(name, country_id),
      district_filter_data(data_updated_at, last_updated),
      district_photos(id),
      district_geo_data(district_id)
    `).not('district_geo_data.geojson', 'is', null);
    if (!isSuperAdmin) query = query.in('city_id', assignedCities);
    return (await rows(query.order('id').range(offset, offset + size - 1)) ?? []) as unknown as DistrictRow[];
  });
}

function summarize(districts: DistrictRow[]) {
  const outdatedBefore = new Date();
  outdatedBefore.setMonth(outdatedBefore.getMonth() - OUTDATED_MONTHS);
  const problematicDistricts = [], outdatedDistricts = [];

  for (const district of districts) {
    const dates = firstRow(district.district_filter_data);
    const lastUpdated = dates?.data_updated_at || dates?.last_updated || district.updated_at || null;
    const summary = {
      id: district.id,
      name: district.name,
      cityName: district.cities?.name || 'Невідомо',
      cityId: district.city_id,
      countryId: district.cities?.country_id,
      isAvailable: district.is_available,
      lastUpdated,
    };
    const missingPhoto = !firstRow(district.district_photos);
    const missingGeo = !firstRow(district.district_geo_data);
    if (missingPhoto || missingGeo) problematicDistricts.push({ ...summary, missingPhoto, missingGeo });
    if (district.is_available && (!lastUpdated || new Date(lastUpdated) < outdatedBefore)) outdatedDistricts.push(summary);
  }

  return {
    totalDistricts: districts.length,
    publishedDistricts: districts.filter(district => district.is_available).length,
    problematicDistricts,
    outdatedDistricts,
  };
}

/** Includes the places that have no districts yet. */
async function countPlaces({ supabaseAdmin, isSuperAdmin, assignedCities }: AdminAccess) {
  const cities = !isSuperAdmin && !assignedCities.length ? [] : await collectPages<{ country_id: string }>(async (offset, size) => {
    let query = supabaseAdmin.from('cities').select('id, country_id');
    if (!isSuperAdmin) query = query.in('id', assignedCities);
    return await rows(query.order('id').range(offset, offset + size - 1)) ?? [];
  });
  const totalCountries = isSuperAdmin
    ? (await rows(supabaseAdmin.from('countries').select('id')) ?? []).length
    : new Set(cities.map(city => city.country_id)).size;
  return { totalCountries, totalCities: cities.length };
}

async function registrationsPerDay({ supabaseAdmin }: AdminAccess, days: number) {
  // listUsers() without paging returns only the first 50 accounts.
  const users = await collectPages<{ created_at?: string }>(async (offset, size) => {
    const { data, error } = await supabaseAdmin.auth.admin.listUsers({ page: offset / size + 1, perPage: size });
    if (error) throw error;
    return data.users;
  });
  const counts = new Map<string, number>();
  for (const user of users) {
    const date = user.created_at?.slice(0, 10);
    if (date) counts.set(date, (counts.get(date) ?? 0) + 1);
  }
  const today = Date.now();
  return Array.from({ length: days }, (_, index) => {
    const date = new Date(today - (days - 1 - index) * 86_400_000).toISOString().slice(0, 10);
    const [, month, day] = date.split('-');
    return { label: `${day}.${month}`, value: counts.get(date) ?? 0 };
  });
}

serveAdmin(async ({ access, body }) => {
  requireAction(access, 'dashboard');
  const days = Math.min(MAX_DAYS, Math.max(1, Math.trunc(Number(body.days)) || 7));
  const [districts, places, chartData] = await Promise.all([loadDistricts(access), countPlaces(access), registrationsPerDay(access, days)]);
  return { stats: { ...summarize(districts), ...places }, chartData };
}, { unavailable: 'Dashboard unavailable' });
