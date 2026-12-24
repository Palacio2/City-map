import fs from 'node:fs/promises';
import path from 'node:path';
import { PARSER_CONFIG } from '../config/parserConfig.js';
import { parserHttp } from '../services/parserHttp.js';

const PAGE_SIZE = 100;
const PAGE_DELAY_MS = 3000;
const URBAN = '1';
const TOWN_OF_MIXED_GMINA = '4';
const DISTRICT = '8';

const pause = (ms) => new Promise(resolve => setTimeout(resolve, ms));

/** "M.st.Warszawa od 2002", "Wałbrzych od 2013", "Piaseczno - miasto" → the name people use; null for closed units. */
export function cityName(unitName) {
    if (/ do \d{4}$/.test(unitName)) return null;
    return unitName.replace(/^m\.\s*st\.\s*/i, '').replace(/ od \d{4}$/, '').replace(/ - (miasto|dzielnica)$/, '').trim();
}

/** BDL unit 071412865011 → { powiat: '1465', terc: '1465011' }. */
export function terytOf(unitId) {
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
    const cities = units
        .filter(({ id, name }) => [URBAN, TOWN_OF_MIXED_GMINA].includes(id.at(-1)) && cityName(name))
        .map(unit => ({ unitId: unit.id, name: cityName(unit.name), population: populationOf(unit), parentId: powiatUnit(unit.id), ...terytOf(unit.id), districts: [] }))
        .filter(city => city.population >= minPopulation)
        .sort((a, b) => b.population - a.population);
    for (const unit of units) {
        if (unit.id.at(-1) !== DISTRICT || populationOf(unit) === 0) continue;
        cities.find(city => city.powiat === terytOf(unit.id).powiat)?.districts.push({ name: cityName(unit.name), population: populationOf(unit) });
    }
    return cities;
}

async function requestUnits(year) {
    const units = [];
    for (let page = 0; ; page++) {
        if (page > 0) await pause(PAGE_DELAY_MS);
        const { data } = await parserHttp.get(PARSER_CONFIG.API.BDL_POPULATION_URL(year, page, PAGE_SIZE), { timeout: 20000 });
        if (!Array.isArray(data?.results)) throw new Error('GUS не повернув список міст');
        units.push(...data.results);
        if (units.length >= data.totalRecords || data.results.length === 0) return units;
    }
}

/**
 * The list takes about forty requests and GUS allows a hundred per quarter of an hour without a key,
 * so it is asked for once a year and kept next to the maps.
 */
export async function loadCities(dataDirectory, year, minPopulation, request = requestUnits) {
    const file = path.join(dataDirectory, `gus-units-${year}.json`);
    let units;
    try {
        units = JSON.parse(await fs.readFile(file, 'utf8'));
    } catch {
        units = await request(year);
        // Figures of a year appear in the spring of the next one, until then the previous list is used.
        if (units.length === 0) return loadPrevious(dataDirectory, year, minPopulation, request);
        await fs.writeFile(file, JSON.stringify(units));
    }
    return citiesFromUnits(units, minPopulation);
}

const loadPrevious = (dataDirectory, year, minPopulation, request) => {
    if (year < new Date().getFullYear() - 1) throw new Error('GUS не має свіжого списку міст');
    return loadCities(dataDirectory, year - 1, minPopulation, request);
};
