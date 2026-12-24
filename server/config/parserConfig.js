export const PARSER_CONFIG = {
    PATHS: {
        LOGS_DIR: "./data/logs",
        DATA_DIR: "./data"
    },
    TIMEOUTS: {
        WAQI_API: 5000
    },
    SCRAPER_MAX_PAGES: 2,
    STATS: {
        COORD_PRECISION: 5 // Кількість знаків після коми для координат
    },
    FILTERS: {
        INVALID_DISTRICT_TERMS: ['województwo', 'powiat', 'gmina', 'okręg', 'parafia']
    },
    API: {
        WAQI_URL: (lat, lon, token) => `https://api.waqi.info/feed/geo:${lat};${lon}/?token=${token}`,
        // /units ignores `name` and lists the whole country; only /units/search filters.
        BDL_UNITS_URL: (name, level) => `https://bdl.stat.gov.pl/api/v1/units/search?name=${encodeURIComponent(name)}&level=${level}&page-size=100&format=json`,
        RCN_FLATS_URL: (filter, count, startIndex) => `https://mapy.geoportal.gov.pl/wss/service/rcn?${new URLSearchParams({
            service: 'WFS', version: '2.0.0', request: 'GetFeature', typeNames: 'ms:lokale', count, startIndex, filter
        })}`,
        BDL_DATA_URL: (unitId, varId) => `https://bdl.stat.gov.pl/api/v1/data/by-unit/${unitId}?var-id=${varId}&format=json`
    },
    QUERIES: {
        OVERPASS_DISTRICTS: (cityName) => {
            // Sanitize cityName to prevent Overpass QL injection
            const safeName = cityName.replace(/["\\[\]{}]/g, '');
            return `[out:json][timeout:30]; area["name"="${safeName}"]["admin_level"~"6|7|8"]->.city; (relation["boundary"="administrative"]["admin_level"~"9|10"](area.city); node["place"="suburb"](area.city); relation["place"="suburb"](area.city); way["place"="suburb"](area.city);); out tags;`;
        }
    },
};
