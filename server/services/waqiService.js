import 'dotenv/config';
import { parserHttp } from './parserHttp.js';
import { PARSER_CONFIG } from '../config/parserConfig.js';

/** Current AQI, or null when unknown: a zero would overwrite the stored value with "perfect air". */
export const getAirQualityWAQI = async (lat, lon) => {
    const token = process.env.WAQI_TOKEN;
    if (!token) return { aqi: null };

    try {
        const { data } = await parserHttp.get(PARSER_CONFIG.API.WAQI_URL(lat, lon, token), {
            timeout: PARSER_CONFIG.TIMEOUTS.WAQI_API
        });
        // Stations without a current reading report "-".
        const aqi = data?.status === 'ok' ? parseInt(data.data?.aqi, 10) : NaN;
        return { aqi: Number.isFinite(aqi) ? aqi : null };
    } catch {
        return { aqi: null };
    }
};
