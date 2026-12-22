import * as turf from '@turf/turf';
import type { GeoFeatureData } from '../types/geo.types';
import { normalizePoiData } from './poiData';

export const parseAndFixGeoJSON = (d: GeoFeatureData): GeoFeatureData | null => {
    if (!d.geojson) return null;
    try {
        const geo = typeof d.geojson === 'string' ? JSON.parse(d.geojson) : d.geojson;
        if (!geo.bbox) geo.bbox = turf.bbox(geo as turf.AllGeoJSON);
        return {
            ...d,
            geojson: geo,
            poi_data: normalizePoiData(d.poi_data)
        };
    } catch (error) {
        console.warn(`Помилка парсингу geojson для району ${d.name || d.id}:`, error);
        return null;
    }
};
