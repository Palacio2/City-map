import * as turf from '@turf/turf';
import { chooseLevel, FULL_COVERAGE } from './boundaries.js';
import { loadCadastralAreas } from './cadastre.js';
import { loadCityParts } from './cityParts.js';

export const REST_NAME = 'Pozostała część miasta';
const HALF = 0.5;
const ENOUGH_PARTS = 5;
// A named corner with a few houses says nothing about prices or shops, it belongs to the rest of the city.
const MIN_RESIDENTS = 300;
// One huge part with crumbs around it is still an undivided city.
const MAX_SHARE = 0.6;

const sum = (values) => values.reduce((total, value) => total + value, 0);

/** The known districts, and one more for everything around them. Null when less than half of the residents are covered. */
export function divideWithRest(sources, city, residentsOf) {
    const [total] = residentsOf([city]);
    const [best] = sources.map(({ level, districts }) => {
        const residents = residentsOf(districts.map(({ geojson }) => geojson));
        const kept = districts.filter((_, index) => residents[index] >= MIN_RESIDENTS);
        const known = residents.filter(value => value >= MIN_RESIDENTS);
        return { level, districts: kept, coverage: sum(known) / total, largest: Math.max(0, ...known) / total };
    }).filter(({ districts, coverage, largest }) => districts.length >= ENOUGH_PARTS && coverage >= HALF && largest <= MAX_SHARE)
        .sort((a, b) => b.coverage - a.coverage);
    if (!best) return null;
    const known = turf.union(turf.featureCollection(best.districts.map(({ geojson }) => geojson)));
    const rest = turf.difference(turf.featureCollection([city, known]));
    const hasRest = rest && residentsOf([rest])[0] >= MIN_RESIDENTS;
    return { level: best.level, coverage: best.coverage, districts: hasRest ? [...best.districts, { name: REST_NAME, geojson: rest }] : best.districts };
}

/** The same outline drawn twice in OSM leaves the second copy without residents. */
function withoutCopies(districts, residentsOf) {
    const residents = residentsOf(districts.map(({ geojson }) => geojson));
    const names = new Set();
    return districts.filter(({ name }, index) => {
        const isCopy = names.has(name) && residents[index] === 0;
        names.add(name);
        return !isCopy;
    });
}

/**
 * Sources in the order of trust: districts of OSM, parts of the city from the state map BDOT10k, named areas of the land register.
 * The first complete one wins; otherwise the best incomplete one together with the rest of the city.
 */
export async function divideCity(city, boundaries, residentsOf, log) {
    const chosen = chooseLevel(boundaries, residentsOf);
    if (chosen.level !== null) return { ...chosen, level: `OSM ${chosen.level}`, districts: withoutCopies(chosen.districts, residentsOf) };

    const [total] = residentsOf([boundaries.city]);
    const sources = ['9', '10', '11'].map(level => ({ level: `OSM ${level}`, districts: boundaries.districts.filter(district => district.level === level) }));
    for (const [level, load] of [['BDOT10k', loadCityParts], ['EGiB', loadCadastralAreas]]) {
        try {
            const districts = await load(city);
            const residents = residentsOf(districts.map(({ geojson }) => geojson));
            const coverage = total > 0 ? sum(residents) / total : 0;
            if (districts.length >= ENOUGH_PARTS && coverage >= FULL_COVERAGE && Math.max(...residents) <= total * MAX_SHARE) return { level, districts, coverage };
            sources.push({ level, districts });
        } catch (error) {
            log(`${level}: ${error.message}`, 'WARNING');
        }
    }
    return divideWithRest(sources, boundaries.city, residentsOf) ?? { ...chosen };
}
