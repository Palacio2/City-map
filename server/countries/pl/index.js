import { fetchCityMacroStats } from "./gusService.js";
import { scrapeRent } from "./otodomScraper.js";
import { fetchFlatSales } from "./rcnService.js";
import { PARSER_CONFIG } from "../../config/parserConfig.js";

export const plAdapter = {
    getMacroStats: fetchCityMacroStats,
    getFlatSales: fetchFlatSales,
    getRent: (url) => scrapeRent(url, PARSER_CONFIG.SCRAPER_MAX_PAGES)
};
