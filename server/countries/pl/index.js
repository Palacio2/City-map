import { fetchCityMacroStats } from "./gusService.js";
import { NO_PRICES, scrapePage } from "./otodomScraper.js";
import { PARSER_CONFIG } from "../../config/parserConfig.js";

export const plAdapter = {
    getMacroStats: fetchCityMacroStats,

    scrapeProperty: async (browser, url, maxPages = PARSER_CONFIG.SCRAPER_MAX_PAGES) => {
        const errors = [];
        const scrape = async (target, type) => {
            try { return await scrapePage(browser, target, type, maxPages); }
            catch (error) { errors.push(error); return NO_PRICES; }
        };
        const sale = await scrape(url, 'sale');
        const rent = await scrape(url.replace('/sprzedaz/', '/wynajem/'), 'rent');

        // Keep a half that worked; a complete failure is retried by the caller.
        if (errors.length === 2) throw errors[0];
        if (errors.length === 1) console.error(`[Scraper] Часткова помилка: ${errors[0].message}`);
        return { sale, rent };
    },

    formatPropertyLog: (saleStats, rentStats) => {
        if (saleStats?.avgPrice > 0 || rentStats?.avgPrice > 0) {
            return `Продаж: ${saleStats.avgPrice || 0}zł | Оренда: ${rentStats.avgPrice || 0}zł`;
        }
        return `⚠️ Нерухомість не знайдена (0zł) - перевірте селектори або посилання!`;
    }
};
