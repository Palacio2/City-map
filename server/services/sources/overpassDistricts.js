import { PARSER_CONFIG } from '../../config/parserConfig.js';
import { logger } from '../../utils/logger.js';
import { queryOverpass } from './overpassClient.js';

function districtNames(elements, cityName) {
    const official = elements.filter(el => el.tags?.admin_level === '9');
    const names = (official.length > 0 ? official : elements)
        .map(el => el.tags?.name)
        .filter(Boolean)
        .filter(name => name.toLowerCase() !== cityName.toLowerCase())
        .filter(name => !PARSER_CONFIG.FILTERS.INVALID_DISTRICT_TERMS.some(term => name.toLowerCase().includes(term)));
    return [...new Set(names)].sort((a, b) => a.localeCompare(b)).map(name => ({ name }));
}

export async function findDistrictsOnOverpass(cityName) {
    const districts = districtNames(await queryOverpass(PARSER_CONFIG.QUERIES.OVERPASS_DISTRICTS(cityName), message => logger.info(message)), cityName);
    logger.info(`[OSM SCAN] ✅ Успішно знайдено ${districts.length} районів!`);
    return districts;
}
