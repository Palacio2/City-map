import path from 'node:path';
import { PARSER_CONFIG } from '../config/parserConfig.js';
import { fetchFlatSales, fetchHouseSales } from '../countries/pl/rcnService.js';
import { scoreCity } from '../services/walking/index.js';
import { ensureRegionMap } from './regionMaps.js';

const SALES_YEARS = 2;

const firstOf = (value) => Array.isArray(value) ? value[0] : value;
const isoDay = (date) => date.toISOString().slice(0, 10);

/** Sales of two years are only a help for districts without a price, so the scores do without them when the register is silent. */
async function loadSales(city, log) {
    const from = new Date();
    from.setUTCFullYear(from.getUTCFullYear() - SALES_YEARS);
    const period = { from: isoDay(from), to: isoDay(new Date()) };
    const load = (fetchSales) => fetchSales(city.name, period, { id: city.unitId }).catch(error => { log(`Реєстр угод: ${error.message}`); return []; });
    const flats = await load(fetchFlatSales);
    return { flats: flats.map(({ coord, sqmPrice }) => ({ coord, price: sqmPrice })), houses: await load(fetchHouseSales) };
}

/** Districts of a stored city with their boundaries and prices. */
async function loadDistricts(db, cityId) {
    const { data, error } = await db.from('districts')
        .select('id,name,district_geo_data(geojson),district_filter_data(average_rent_price,average_sale_price_sqm)').eq('city_id', cityId).order('name');
    if (error) throw error;
    return data.flatMap(({ id, name, district_geo_data: geo, district_filter_data: figures }) => {
        const geojson = firstOf(geo)?.geojson;
        const { average_rent_price: rent, average_sale_price_sqm: sale } = firstOf(figures) ?? {};
        return geojson ? [{ id, name, geojson, rent: Number(rent) || null, sale: Number(sale) || null }] : [];
    });
}

/** Calculates the scores of one stored city. Stores nothing. */
export async function calculateScores({ db, cityId, city }, log) {
    const dataDirectory = PARSER_CONFIG.PATHS.DATA_DIR;
    const mapFile = path.join(dataDirectory, await ensureRegionMap(dataDirectory, city.powiat, log));
    const rows = await scoreCity({ city: city.name, districts: await loadDistricts(db, cityId), mapFile, dataDirectory, ...await loadSales(city, log) }, log);
    return rows.map(({ id, details }) => ({ id, details }));
}
