import { randomUUID } from 'node:crypto';
import { collectDistrictRows } from '../services/parserCore.js';
import { chooseLevel, FULL_COVERAGE, loadBoundaries } from './boundaries.js';
import { loadCityParts } from './cityParts.js';
import { residentsIn, scaleToCity } from './populationGrid.js';
import { rentLink } from './otodomLinks.js';
import { cityState, findProblems } from './checks.js';

/** Two districts may share a name in OSM, the database allows it once per city. */
function withUniqueNames(districts) {
    const seen = new Map();
    return districts.map(district => {
        const count = (seen.get(district.name) ?? 0) + 1;
        seen.set(district.name, count);
        return count === 1 ? district : { ...district, name: `${district.name} (${count})` };
    });
}

/** Districts of OSM, then the parts of the city from the state map BDOT10k; the city stays whole when neither is complete. */
async function divideCity(city, boundaries, grid, logger) {
    const residentsOf = polygons => residentsIn(grid, polygons);
    const chosen = chooseLevel(boundaries, residentsOf);
    if (chosen.level !== null) return chosen;
    try {
        const parts = await loadCityParts(city);
        const [total] = residentsOf([boundaries.city]);
        const coverage = total > 0 ? residentsOf(parts.map(part => part.geojson)).reduce((sum, value) => sum + value, 0) / total : 0;
        if (parts.length >= 2 && coverage >= FULL_COVERAGE) return { level: 'BDOT10k', districts: parts, coverage };
        return { ...chosen, coverage: Math.max(chosen.coverage, coverage) };
    } catch (error) {
        logger.log(`BDOT10k: ${error.message}`, 'WARNING');
        return chosen;
    }
}

/** Collects one city from all sources and checks it. Stores nothing. */
export async function collectCity({ city, fields, grid, pbfFileName, sources }, logger) {
    const boundaries = await loadBoundaries(city);
    const chosen = await divideCity(city, boundaries, grid, logger);
    // Without a usable division the city is kept whole: invented borders would look like real districts.
    const divided = chosen.level !== null;
    const parts = divided ? withUniqueNames(chosen.districts) : [{ name: city.name, geojson: boundaries.city }];
    logger.log(divided ? `Районів: ${parts.length} (джерело меж: ${chosen.level === 'BDOT10k' ? chosen.level : `OSM, рівень ${chosen.level}`})` : `Повного поділу на райони немає (${Math.round(chosen.coverage * 100)} % мешканців), місто зібрано цілим`, 'INFO');

    const districts = parts.map(part => ({ id: randomUUID(), name: part.name }));
    const rows = await collectDistrictRows({
        cityName: city.name,
        countryCode: 'PL',
        bdlUnit: { id: city.unitId, parentId: city.parentId },
        pbfFileName,
        enabledSources: sources,
        districts,
        districtsData: districts.map(({ id, name }, index) => ({ district_id: id, name, geojson: parts[index].geojson })),
        propertyUrls: Object.fromEntries(districts.map(({ id, name }) => [id, rentLink(city, divided ? name : null) ?? ''])),
    }, fields, logger);

    const estimates = scaleToCity(residentsIn(grid, parts.map(part => part.geojson)), city.population);
    rows.forEach((row, index) => {
        const official = city.districts.find(({ name }) => name === row.district_name)?.population;
        row.population_estimate = divided ? official ?? estimates[index] : city.population;
        // Only a published figure goes here, the site marks all the others as an estimate.
        if (official || !divided) row.registered_population = row.population_estimate;
        row.city_population = city.population;
    });

    const coverage = { level: chosen.level, share: chosen.coverage };
    const [first = {}] = rows;
    const problems = findProblems({ city: { salary: first.average_salary, unemployment: first.unemployment_rate }, rows, coverage });
    return { city, coverage, rows, geojson: parts.map(part => part.geojson), problems, state: cityState(problems) };
}
