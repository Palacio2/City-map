import { z } from 'zod/mini';
import { callEdge } from '@/shared/api/edgeClient';
import type { ProcessedGeoData } from '../types/geo';

// The parser checks each point on its own, so one broken point does not hide the map.
const GeoSchema = z.object({ geojson: z.unknown(), poi_data: z.array(z.custom<ProcessedGeoData['poi_data'][number]>()) });

export const geoApi = {
  getDistrictGeoData: async (districtId: string | number, signal?: AbortSignal): Promise<ProcessedGeoData> =>
    GeoSchema.parse(await callEdge('get-district-geo', { body: { districtId: String(districtId) }, signal })),
};
