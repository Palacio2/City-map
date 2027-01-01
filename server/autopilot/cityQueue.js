import fs from 'node:fs/promises';
import path from 'node:path';
import { PARSER_CONFIG } from '../config/parserConfig.js';
import { BDL_VARS } from '../countries/pl/gusService.js';
import { parserHttp } from '../services/parserHttp.js';

const PAGE_SIZE = 100;
const PAGE_DELAY_MS = 3000;
const URBAN = '1';
const RURAL = '2';
const TOWN_OF_MIXED_GMINA = '4';
const DISTRICT = '8';

const pause = (ms) => new Promise(resolve => setTimeout(resolve, ms));

/** "M.st.Warszawa od 2002", "Wałbrzych od 2013", "Piaseczno - miasto" → the name people use; null for closed units. */
export function cityName(unitName) {
    if (/ do \d{4}$/.test(unitName)) return null;
    return unitName.replace(/^m\.\s*st\.\s*/i, '').replace(/ od \d{4}$/, '').replace(/ - (miasto|dzielnica)$/, '').trim();
}

/** BDL unit 071412865011 → { powiat: '1465', terc: '1465011' }. */
function terytOf(unitId) {
    const powiat = unitId.slice(2, 4) + unitId.slice(7, 9);
    return { powiat, terc: powiat + unitId.slice(9, 12) };
}

/** Salary and unemployment are published for the powiat, the parent of the gmina. */
const powiatUnit = (unitId) => unitId.slice(0, 9) + '000';

const populationOf = (unit) => {
    const value = Number(unit.values?.at(-1)?.val);
    return Number.isFinite(value) ? Math.round(value * 1000) : 0;
};

/** Every city of Poland from the register of GUS, largest first; Warsaw also carries its official districts. */
export function citiesFromUnits(units, minPopulation) {
    const rural = new Set(units.filter(({ id, name }) => id.at(-1) === RURAL && cityName(name)).map(({ id, name }) => `${terytOf(id).powiat} ${cityName(name)}`));
    const cities = units
        .filter(({ id, name }) => [URBAN, TOWN_OF_MIXED_GMINA].includes(id.at(-1)) && cityName(name))
        .map(unit => ({ unitId: unit.id, name: cityName(unit.name), population: populationOf(unit), parentId: powiatUnit(unit.id), ...terytOf(unit.id), districts: [] }))
        .map(city => ({ ...city, hasRuralNamesake: city.unitId.at(-1) === URBAN && rural.has(`${city.powiat} ${city.name}`) }))
        .filter(city => city.population >= minPopulation)
        .sort((a, b) => b.population - a.population);
    for (const unit of units) {
        if (unit.id.at(-1) !== DISTRICT || populationOf(unit) === 0) continue;
        cities.find(city => city.powiat === terytOf(unit.id).powiat)?.districts.push({ name: cityName(unit.name), population: populationOf(unit) });
    }
    return cities;
}

const VARIABLES = {
    cities: { variable: BDL_VARS.POPULATION, level: 6 },
    salary: { variable: BDL_VARS.SALARY, level: 5 },
    unemployment: { variable: BDL_VARS.UNEMPLOYMENT, level: 5 },
};

async function requestUnits(table, year) {
    const { variable, level } = VARIABLES[table];
    const units = [];
    for (let page = 0; ; page++) {
        await pause(PAGE_DELAY_MS);
        const { data } = await parserHttp.get(PARSER_CONFIG.API.BDL_VARIABLE_URL(variable, level, year, page, PAGE_SIZE), { timeout: 20000 });
        if (!Array.isArray(data?.results)) throw new Error('GUS не повернув дані міст');
        units.push(...data.results);
        if (units.length >= data.totalRecords || data.results.length === 0) return units;
    }
}

/**
 * Whole tables of GUS, kept next to the maps: without a key it allows about a hundred requests per quarter of an hour,
 * and asking city by city left Warsaw without salary. Figures of a year appear during the next one, until then the previous are used.
 */
async function loadTable(dataDirectory, table, year, request) {
    let failure = null;
    for (const candidate of [year, year - 1]) {
        const file = path.join(dataDirectory, `gus-${table}-${candidate}.json`);
        try {
            return JSON.parse(await fs.readFile(file, 'utf8'));
        } catch {
            // In January the new year is asked for every night; when GUS does not answer, the stored tables of the last one still serve.
            const units = await request(table, candidate).catch(error => { failure ??= error; return []; });
            if (units.length === 0) continue;
            await fs.writeFile(file, JSON.stringify(units));
            return units;
        }
    }
    throw new Error(`GUS не має свіжих даних (${table})${failure ? `: ${failure.message}` : ''}`);
}

const valuesByUnit = (units) => new Map(units.map(unit => [unit.id, Number(unit.values?.at(-1)?.val) || null]));

/** Cities with their population, average salary and unemployment. */
export async function loadCities(dataDirectory, year, minPopulation, request = requestUnits) {
    const cities = citiesFromUnits(await loadTable(dataDirectory, 'cities', year, request), minPopulation);
    const salary = valuesByUnit(await loadTable(dataDirectory, 'salary', year, request));
    const unemployment = valuesByUnit(await loadTable(dataDirectory, 'unemployment', year, request));
    return cities.map(city => ({
        ...city,
        salary: salary.has(city.parentId) ? Math.round(salary.get(city.parentId)) || null : null,
        unemployment: unemployment.get(city.parentId) ?? null,
    }));
}
