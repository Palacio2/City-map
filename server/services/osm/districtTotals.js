import { LOGS } from '../../config/logTemplates.js';
import { PARSER_CONFIG } from '../../config/parserConfig.js';

const roundCoord = (value) => parseFloat(value.toFixed(PARSER_CONFIG.STATS.COORD_PRECISION));

const METERS_PER_DEGREE = 111320;
/** Flat-earth distance, exact enough within a district. */
const metersBetween = (lat1, lon1, lat2, lon2) => Math.hypot(lat1 - lat2, (lon1 - lon2) * Math.cos(lat1 * Math.PI / 180)) * METERS_PER_DEGREE;

export function createDistrictTotals(districts, metrics) {
    return Object.fromEntries(districts.map(district => [district.id, {
        district_id: district.id,
        district_name: district.name,
        district_area_sqm: Math.round(district.areaSqm),
        residential_area_sqm: 0,
        poi_data: [],
        ...Object.fromEntries(metrics.map(metric => [metric.db, 0])),
    }]));
}

/** Stored POI format is [lat, lon, type, source], unlike GeoJSON's [lon, lat]. */
export function addPoi(totals, { coord: [lon, lat], matchedMetrics }, mergeMeters = {}) {
    for (const metric of matchedMetrics) {
        const type = metric.replace('_count', '');
        const isCounted = ([poiLat, poiLon, poiType]) => poiType === type && metersBetween(poiLat, poiLon, lat, lon) <= mergeMeters[metric];
        if (mergeMeters[metric] && totals.poi_data.some(isCounted)) continue;
        totals[metric]++;
        totals.poi_data.push([roundCoord(lat), roundCoord(lon), type, 'parser']);
    }
}

export function logDistrictTotals(totals, metrics, logger) {
    const found = metrics.filter(metric => totals[metric.db] > 0);
    const zeroes = metrics.filter(metric => !(totals[metric.db] > 0));
    logger(LOGS.OSM_SUCCESS(totals.district_name, found.length,
        found.map(metric => `${metric.label}: ${totals[metric.db]}`).join(', '),
        zeroes.map(metric => metric.label).join(', ')), 'SUCCESS');
}
