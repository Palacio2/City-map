import { fetchCityMacroStats } from "./gusService.js";
import { scrapeCityRents, scrapeRent } from "./otodomScraper.js";
import { fetchFlatSales } from "./rcnService.js";
import { PARSER_CONFIG } from "../../config/parserConfig.js";

export const plAdapter = {
    getMacroStats: fetchCityMacroStats,
    getFlatSales: fetchFlatSales,
    getRent: (url) => scrapeRent(url, PARSER_CONFIG.SCRAPER_MAX_PAGES),
    getCityRents: (url, districts, aliases) => scrapeCityRents(url, districts, aliases, PARSER_CONFIG.SCRAPER_MAX_CITY_PAGES)
};
