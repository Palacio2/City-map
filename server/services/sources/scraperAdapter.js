import retry from 'async-retry';
import { RENT_PRICES_ENABLED } from '../../../shared/siteConfig.ts';
import { getCountryAdapter } from '../../countries/index.js';
import { assertPropertyUrl } from '../outboundPolicy.js';

const RETRY_OPTIONS = { retries: 2, factor: 2, minTimeout: 2000, maxTimeout: 10000 };

function propertyUrl(config, districtId) {
    const url = config.propertyUrls?.[districtId] || config.otodomUrls?.[districtId];
    return url && url !== '#' ? url : null;
}

/** Monthly rents from Otodom, one district at a time to keep the load on the site low. */
export const scraperAdapter = {
    async fetchData(config, fields, logger) {
        const results = {};
        if (!RENT_PRICES_ENABLED) {
            logger.log('[SCRAPER] Оренду вимкнено в shared/siteConfig.ts', 'WARNING');
            return results;
        }
        const adapter = getCountryAdapter(config.countryCode);
        if (config.cityRentUrl) {
            try {
                const rents = await adapter.getCityRents(config.cityRentUrl, config.districts.map(({ name }) => name), config.districtAliases);
                for (const { id, name } of config.districts) results[id] = { rent: { avgPrice: rents.get(name) ?? null } };
                const known = [...rents.values()].filter(Boolean).length;
                logger.log(`[SCRAPER] Оренда є для ${known} з ${config.districts.length} районів`, known > 0 ? 'SUCCESS' : 'WARNING');
            } catch (e) {
                logger.log(`[SCRAPER] 🛑 ${e.message}`, 'ERROR');
            }
            return results;
        }
        // Prices come from the URL, so districts without a stored boundary are included.
        const districts = config.districts.map(({ id, name }) => ({ id, name, url: propertyUrl(config, id) }));
        // Validate persisted jobs as well as HTTP input, before the first request.
        for (const { url } of districts) if (url) assertPropertyUrl(url);

        for (const { id, name, url } of districts) {
            if (!url) {
                logger.log(`[SCRAPER] ⚠️ Пропущено ${name}: немає посилання`, 'WARNING');
                continue;
            }
            try {
                const avgPrice = await retry(() => adapter.getRent(url).catch(error => {
                    // Otodom has no such district, so asking again only adds load.
                    if (error.response?.status === 404) throw Object.assign(new Error('Otodom не знає такого району, виправте посилання'), { bail: true });
                    throw error;
                }), RETRY_OPTIONS);
                results[id] = { rent: { avgPrice } };
                if (avgPrice === null) logger.log(`[SCRAPER] ⚠️ ${name}: замало оголошень, оренду не змінено`, 'WARNING');
                else logger.log(`[SCRAPER] 🏠 ${name}: оренда ${avgPrice} zł`, 'SUCCESS');
            } catch (e) {
                logger.log(`[SCRAPER] 🛑 ${name}: ${e.message}`, 'ERROR');
            }
        }
        return results;
    }
};
