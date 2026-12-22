import type { NormalizedPoiPoint } from '@/features/admin/core/types/geo.types';

export const toPoiType = (fieldKey: string) => fieldKey.replace('_count', '');

export const countPoisOfField = (pois: NormalizedPoiPoint[], fieldKey: string) => {
    const poiType = toPoiType(fieldKey);
    return pois.filter(poi => poi[2] === poiType || poi[2] === fieldKey).length;
};

/**
 * Counts only for fields that have, or had, points on the map. Other metrics
 * (population, prices, areas) are not point counts and must stay untouched.
 */
export const getUpdatedPoiCounts = (
    fields: { key: string }[],
    initialPois: NormalizedPoiPoint[],
    currentPois: NormalizedPoiPoint[]
): Record<string, number> => {
    const counts: Record<string, number> = {};
    fields.forEach(({ key }) => {
        const count = countPoisOfField(currentPois, key);
        if (count > 0 || countPoisOfField(initialPois, key) > 0) counts[key] = count;
    });
    return counts;
};
