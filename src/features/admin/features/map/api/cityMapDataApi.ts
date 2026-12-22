import { adminGeoApi } from '@/features/admin/core/api/adminGeoApi';
import { assignColorsToFeatures } from '@/features/admin/core/utils/featureColors';
import { parseAndFixGeoJSON } from '@/features/admin/core/utils/geoJson';
import type { GeoFeatureData } from '@/features/admin/core/types/geo.types';

/** City districts with parsed boundaries, normalized points and distinct colours. */
export const loadCityMapData = async (cityId: string): Promise<GeoFeatureData[]> => {
    const response = await adminGeoApi.getMapData(cityId) as { data?: GeoFeatureData[] } | GeoFeatureData[];
    const districts = Array.isArray(response) ? response : (response?.data || []);
    return assignColorsToFeatures(districts.map(parseAndFixGeoJSON).filter((d): d is GeoFeatureData => Boolean(d)));
};
