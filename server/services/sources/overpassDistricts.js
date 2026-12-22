import { PARSER_CONFIG } from '../../config/parserConfig.js';
import { logger } from '../../utils/logger.js';
import { parserHttp } from '../parserHttp.js';

const ENDPOINTS = [
    'https://overpass-api.de/api/interpreter',
    'https://lz4.overpass-api.de/api/interpreter',
    'https://z.overpass-api.de/api/interpreter',
    'https://overpass.kumi.systems/api/interpreter',
];

async function queryElements(endpoint, query) {
    const { data } = await parserHttp.post(endpoint, new URLSearchParams({ data: query }).toString(), {
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            'Accept': 'application/json',
            'User-Agent': 'CityMapsParserBot/1.0 (Contact: admin@citymaps.com)'
        },
        timeout: 15000
    });
    // Overpass answers 200 with a remark when the query itself timed out or ran out of memory.
    if (!Array.isArray(data?.elements)) throw new Error('Unexpected Overpass response');
    if (/runtime error/i.test(data.remark ?? '')) throw new Error(data.remark);
    return data.elements;
}

function districtNames(elements, cityName) {
    const official = elements.filter(el => el.tags?.admin_level === '9');
    const names = (official.length > 0 ? official : elements)
        .map(el => el.tags?.name)
        .filter(Boolean)
        .filter(name => name.toLowerCase() !== cityName.toLowerCase())
        .filter(name => !PARSER_CONFIG.FILTERS.INVALID_DISTRICT_TERMS.some(term => name.toLowerCase().includes(term)));
    return [...new Set(names)].sort((a, b) => a.localeCompare(b)).map(name => ({ name }));
}

/** Tries the public Overpass mirrors in turn; throws only when all of them fail. */
export async function findDistrictsOnOverpass(cityName) {
    const query = PARSER_CONFIG.QUERIES.OVERPASS_DISTRICTS(cityName);
    let lastError;
    for (const endpoint of ENDPOINTS) {
        try {
            logger.info(`[OSM SCAN] Спроба отримати райони з сервера: ${endpoint}`);
            const districts = districtNames(await queryElements(endpoint, query), cityName);
            logger.info(`[OSM SCAN] ✅ Успішно знайдено ${districts.length} районів!`);
            return districts;
        } catch (err) {
            logger.info(`[OSM SCAN] ⚠️ Сервер ${endpoint} не відповів: ${err.message}`);
            lastError = err;
        }
    }
    logger.error('[OSM SCAN] ❌ Всі сервери OSM недоступні.');
    throw new Error(`OSM API Error: ${lastError.message}`);
}
