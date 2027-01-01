import { getCountryAdapter } from '../../countries/index.js';
import { typicalPrice } from '../priceStats.js';
import { createDistrictIndex } from '../osm/districtIndex.js';

// Fewer contracts let one unusual flat move the price of the whole district.
const MIN_SALES = 10;
const PERIOD_MONTHS = 12;
// In quiet districts a year has too few contracts, so the year before is added.
const LONG_PERIOD_MONTHS = 24;

const isoDay = (date) => date.toISOString().slice(0, 10);

function monthsAgo(months, now = new Date()) {
    const start = new Date(now);
    start.setUTCMonth(start.getUTCMonth() - months);
    return isoDay(start);
}

/** Median price per square metre of the flats sold in every district during the last year, or two years where contracts are few. */
export const rcnAdapter = {
    async fetchData(config, fields, logger) {
        const results = {};
        try {
            const sales = await getCountryAdapter(config.countryCode).getFlatSales(config.cityName, { from: monthsAgo(LONG_PERIOD_MONTHS), to: isoDay(new Date()) }, config.bdlUnit);
            const index = createDistrictIndex(config.districtsData, (message, status) => logger.log(message, status));
            const prices = new Map(index.districts.map(district => [district.id, []]));
            for (const { coord, ...sale } of sales) prices.get(index.find(coord)?.id)?.push(sale);
            const lastYear = monthsAgo(PERIOD_MONTHS);

            for (const { id, name } of index.districts) {
                const recent = prices.get(id).filter(({ date }) => date >= lastYear);
                const isLong = recent.length < MIN_SALES;
                const values = (isLong ? prices.get(id) : recent).map(({ sqmPrice }) => sqmPrice);
                if (values.length < MIN_SALES) {
                    logger.log(`[RCN] ${name}: замало угод (${values.length}), ціну не змінено`, 'WARNING');
                    continue;
                }
                results[id] = { average_sale_price_sqm: typicalPrice(values) };
                logger.log(`[RCN] ${name}: ${results[id].average_sale_price_sqm} zł/м² за ${values.length} угодами${isLong ? ' за два роки' : ''}`, 'SUCCESS');
            }
        } catch (e) {
            logger.log(`[RCN] Помилка: ${e.message}`, 'ERROR');
            if (config.needsSales) throw e;
        }
        return results;
    }
};
