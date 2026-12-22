import * as turf from '@turf/turf';
import { getAirQualityWAQI } from '../waqiService.js';
import { LOGS } from '../../config/logTemplates.js';

export const waqiAdapter = {
    async fetchData(config, fields, logger) {
        const results = {};
        for (const d of config.districtsData) {
            const [minLon, minLat, maxLon, maxLat] = turf.bbox(d.geojson);
            const waqi = await getAirQualityWAQI((minLat + maxLat) / 2, (minLon + maxLon) / 2);
            results[d.district_id] = waqi;
            if (waqi.aqi === null) logger.log(LOGS.AQI_FAIL(d.name), 'WARNING');
            else logger.log(LOGS.AQI_SUCCESS(d.name, waqi.aqi), 'SUCCESS');
        }
        return results;
    }
};
