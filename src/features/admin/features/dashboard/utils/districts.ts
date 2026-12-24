import { ROUTES } from '@shared/routes';
import type { AttentionDistrict, DashboardStats, DistrictRowData } from '../types';

/** Merges both lists: a district may be problematic and outdated at the same time. */
export const combineDistricts = (stats: DashboardStats): AttentionDistrict[] => {
    const map = new Map<string, AttentionDistrict>();
    (stats.problematicDistricts || []).forEach(d => map.set(d.id, { ...d, isProblematic: true }));
    (stats.outdatedDistricts || []).forEach(d => map.set(d.id, { ...d, ...map.get(d.id), isOutdated: true }));
    return Array.from(map.values());
};

/** ManualTab reads these parameters; '...' makes it load the missing name itself. */
export const getDistrictEditUrl = (district: Partial<DistrictRowData>): string => {
    const params = new URLSearchParams();

    if (district.countryId) params.set('country', district.countryId);
    params.set('countryName', '...');

    if (district.cityId) params.set('city', district.cityId);
    if (district.cityName) params.set('cityName', district.cityName);
    else params.set('cityName', '...');

    if (district.id) params.set('district', district.id);
    if (district.name) params.set('districtName', district.name);
    else params.set('districtName', '...');

    return `${ROUTES.admin}?${params.toString()}`;
};
