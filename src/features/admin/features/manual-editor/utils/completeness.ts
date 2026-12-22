import { normalizePoiData } from '@/features/admin/core/utils/poiData';
import type { Completeness } from '../types';

const isPositive = (value: unknown) => Number(value) > 0;

export const getCompleteness = (formData: Record<string, unknown>, photoPreview: string | null): Completeness => ({
    geo: formData.geojson ? 'green' : 'red',
    photo: photoPreview ? 'green' : 'red',
    pop: isPositive(formData.population) ? 'green' : 'red',
    prices: isPositive(formData.average_property_price) || isPositive(formData.average_rent_price) ? 'green' : 'red',
    infra: normalizePoiData(formData.poi_data).length > 0 ? 'green' : 'yellow'
});
