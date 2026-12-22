import pLimit from 'p-limit';
import retry from 'async-retry';
import { getCountryAdapter } from '../../countries/index.js';
import { LOGS } from '../../config/logTemplates.js';
import { launchBrowser } from '../browser.js';
import { assertPropertyUrl } from '../outboundPolicy.js';

const MAX_PARALLEL_TABS = 3;
const RETRY_OPTIONS = { retries: 2, factor: 2, minTimeout: 2000, maxTimeout: 10000 };

function propertyUrl(config, districtId) {
    const url = config.propertyUrls?.[districtId] || config.otodomUrls?.[districtId];
    return url && url !== '#' ? url : null;
}

async function scrapeDistrict(browser, adapter, { name, url }, logger) {
    return retry(async (_bail, attempt) => {
        if (attempt > 1) logger.log(`[SCRAPER] 🔄 Спроба ${attempt} для ${name} за URL: ${url}`, 'INFO');
        let context = null;
        try {
            // Ізольований контекст (incognito) для кожної вкладки
            context = await browser.createBrowserContext();
            const stats = await adapter.scrapeProperty(context, url);
            const message = adapter.formatPropertyLog(stats.sale, stats.rent);
            if (message) logger.log(LOGS.PROP_SUCCESS(name, message), 'SUCCESS');
            else logger.log(`[SCRAPER] ⚠️ Парсер відпрацював, але ціни для ${name} дорівнюють нулю.`, 'WARNING');
            return stats;
        } catch (e) {
            logger.log(`[SCRAPER] ❌ Помилка на спробі ${attempt} для ${name}: ${e.message}`, 'ERROR');
            throw e;
        } finally {
            if (context) await context.close();
        }
    }, RETRY_OPTIONS);
}

export const scraperAdapter = {
    async fetchData(config, fields, logger) {
        const results = {};
        const adapter = getCountryAdapter(config.countryCode);

        // Prices come from the URL, so districts without a stored boundary are included.
        const districts = config.districts.map(({ id, name }) => ({ id, name, url: propertyUrl(config, id) }));
        // Validate persisted jobs as well as HTTP input, before starting Chromium.
        for (const { url } of districts) if (url) assertPropertyUrl(url);

        let browser = null;
        try {
            logger.log(`[SCRAPER] 🌐 Запуск єдиного браузера для всіх районів...`, 'INFO');
            browser = await launchBrowser();

            const limit = pLimit(MAX_PARALLEL_TABS);
            await Promise.all(districts.map(district => limit(async () => {
                if (!district.url) {
                    logger.log(`[SCRAPER] ⚠️ Пропущено ${district.name}: немає URL для парсингу`, 'WARNING');
                    return;
                }
                try {
                    results[district.id] = await scrapeDistrict(browser, adapter, district, logger);
                } catch (e) {
                    logger.log(`[SCRAPER] 🛑 Усі спроби для ${district.name} вичерпані. Останній збій: ${e.message}`, 'ERROR');
                }
            })));
        } catch (e) {
            logger.log(`[SCRAPER] 🛑 Критична помилка браузера: ${e.message}`, 'ERROR');
        } finally {
            if (browser) await browser.close();
        }
        return results;
    }
};
