export const PARSER_CONFIG = {
    PATHS: {
        LOGS_DIR: "./data/logs",
        DATA_DIR: "./data"
    },
    TIMEOUTS: {
        WAQI_API: 5000
    },
    SCRAPER_MAX_PAGES: 2,
    SCRAPER_MAX_CITY_PAGES: 40,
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
        PRG_UNITS_URL: (code) => `https://mapy.geoportal.gov.pl/wss/service/PZGIK/PRG/WFS/AdministrativeBoundaries?${new URLSearchParams({
            service: 'WFS', version: '2.0.0', request: 'GetFeature', typeNames: 'ms:A06_Granice_obrebow_ewidencyjnych', count: 1000,
            filter: `<fes:Filter xmlns:fes="http://www.opengis.net/fes/2.0"><fes:PropertyIsLike wildCard="*" singleChar="." escapeChar="!"><fes:ValueReference>JPT_KOD_JE</fes:ValueReference><fes:Literal>${code}*</fes:Literal></fes:PropertyIsLike></fes:Filter>`
        })}`,
        RCN_COUNT_URL: (filter) => `https://mapy.geoportal.gov.pl/wss/service/rcn?${new URLSearchParams({
            service: 'WFS', version: '2.0.0', request: 'GetFeature', typeNames: 'ms:lokale', resultType: 'hits', filter
        })}`,
        RCN_HOUSES_URL: (filter, count, startIndex) => `https://mapy.geoportal.gov.pl/wss/service/rcn?${new URLSearchParams({
            service: 'WFS', version: '2.0.0', request: 'GetFeature', typeNames: 'ms:budynki', count, startIndex, filter
        })}`,
        BDL_VARIABLE_URL: (variable, level, year, page, pageSize) => `https://bdl.stat.gov.pl/api/v1/data/by-variable/${variable}?unit-level=${level}&year=${year}&page=${page}&page-size=${pageSize}&format=json`,
        BDL_DATA_URL: (unitId, varId) => `https://bdl.stat.gov.pl/api/v1/data/by-unit/${unitId}?var-id=${varId}&format=json`
    },
    QUERIES: {
        CITY_BOUNDARY: (terc, name) => `[out:json][timeout:60];rel["teryt:terc"="${terc}"][boundary=administrative];${terc.endsWith('4')
            ? `rel["teryt:terc"="${terc.slice(0, -1)}3"][boundary=administrative];map_to_area->.g;rel(area.g)[boundary=administrative][admin_level=8]["name"="${name.replace(/["\\\\]/g, '')}"];` : ''}out geom;`,
        CITY_DISTRICTS: (relationId) => `[out:json][timeout:90];rel(${relationId});map_to_area->.c;rel(area.c)[boundary=administrative][admin_level~"^(9|10|11)$"][name];out geom;`,
        OVERPASS_DISTRICTS: (cityName) => {
            // Sanitize cityName to prevent Overpass QL injection
            const safeName = cityName.replace(/["\\[\]{}]/g, '');
            return `[out:json][timeout:30]; area["name"="${safeName}"]["admin_level"~"6|7|8"]->.city; (relation["boundary"="administrative"]["admin_level"~"9|10"](area.city); node["place"="suburb"](area.city); relation["place"="suburb"](area.city); way["place"="suburb"](area.city);); out tags;`;
        }
    },
};
