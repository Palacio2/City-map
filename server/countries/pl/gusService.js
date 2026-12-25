import { parserHttp } from '../../services/parserHttp.js';
import { PARSER_CONFIG } from '../../config/parserConfig.js';

export const BDL_VARS = {
    SALARY: 64428,
    UNEMPLOYMENT: 60270,
    POPULATION: 1645341
};

const GMINA_LEVEL = 6;
const URBAN_GMINA = '1';
const MIXED_GMINA = '3';

/** "M.st.Warszawa od 2002" is Warszawa; units closed in the past ("… do 2001") have no current name. */
function currentName(name) {
    if (/ do \d{4}$/.test(name)) return null;
    return name.replace(/^m\.\s*st\.\s*/i, '').replace(/ od \d{4}$/, '').trim().toLowerCase();
}

/** The gmina of the city itself. A guess would publish the figures of another town, so doubts are errors. */
export async function findCity(cityName) {
    const { data } = await parserHttp.get(PARSER_CONFIG.API.BDL_UNITS_URL(cityName, GMINA_LEVEL), { timeout: 8000 });
    const wanted = cityName.trim().toLowerCase();
    const matches = (data?.results ?? []).filter(unit => unit.level === GMINA_LEVEL && currentName(unit.name) === wanted);
    const urban = matches.filter(unit => unit.kind === URBAN_GMINA);
    const cities = urban.length > 0 ? urban : matches.filter(unit => unit.kind === MIXED_GMINA);
    if (cities.length === 0) throw new Error(`місто "${cityName}" не знайдено в базі BDL`);
    if (cities.length > 1) throw new Error(`у базі BDL кілька міст з назвою "${cityName}"`);
    return cities[0];
}

/** Newest value of a variable; null when it is missing or the request failed. */
async function latestValue(variableId, unitId) {
    try {
        const { data } = await parserHttp.get(PARSER_CONFIG.API.BDL_DATA_URL(unitId, variableId), { timeout: 6000 });
        const values = data?.results?.[0]?.values ?? [];
        if (values.length === 0) return null;
        const latest = values.reduce((best, item) => Number(item.year) > Number(best.year) ? item : best);
        if (latest.val == null || latest.val === '') return null;
        const value = Number(latest.val);
        return Number.isFinite(value) && value >= 0 ? value : null;
    } catch {
        return null;
    }
}

/** City-wide figures. Salary and unemployment are published only for the powiat, the parent of the gmina. */
export async function fetchCityMacroStats(cityName, knownCity) {
    const city = knownCity ?? await findCity(cityName);
    const [salary, unemployment, populationThousands] = await Promise.all([
        latestValue(BDL_VARS.SALARY, city.parentId),
        latestValue(BDL_VARS.UNEMPLOYMENT, city.parentId),
        latestValue(BDL_VARS.POPULATION, city.id)
    ]);
    return {
        salary: salary == null ? null : Math.round(salary),
        unemployment,
        population: populationThousands == null ? null : Math.round(populationThousands * 1000)
    };
}
