import { getCountryAdapter } from '../../countries/index.js';
import { typicalPrice } from '../priceStats.js';
import { createDistrictIndex } from '../osm/districtIndex.js';

const MIN_SALES = 5;
const PERIOD_MONTHS = 12;

function periodStart(now = new Date()) {
    const start = new Date(now);
    start.setUTCMonth(start.getUTCMonth() - PERIOD_MONTHS);
    return start.toISOString().slice(0, 10);
}

/** Median price per square metre of the flats sold in every district during the last year. */
export const rcnAdapter = {
    async fetchData(config, fields, logger) {
        const results = {};
        try {
            const sales = await getCountryAdapter(config.countryCode).getFlatSales(config.cityName, periodStart());
            const index = createDistrictIndex(config.districtsData, (message, status) => logger.log(message, status));
            const prices = new Map(index.districts.map(district => [district.id, []]));
            for (const { coord, sqmPrice } of sales) prices.get(index.find(coord)?.id)?.push(sqmPrice);

            for (const { id, name } of index.districts) {
                const values = prices.get(id);
                if (values.length < MIN_SALES) {
                    logger.log(`[RCN] ${name}: замало угод (${values.length}), ціну не змінено`, 'WARNING');
                    continue;
                }
                results[id] = { average_sale_price_sqm: typicalPrice(values) };
                logger.log(`[RCN] ${name}: ${results[id].average_sale_price_sqm} zł/м² за ${values.length} угодами`, 'SUCCESS');
            }
        } catch (e) {
            logger.log(`[RCN] Помилка: ${e.message}`, 'ERROR');
        }
        return results;
    }
};
