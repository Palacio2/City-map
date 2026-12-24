import { randomUUID } from 'node:crypto';
import { collectDistrictRows } from '../services/parserCore.js';
import { loadBoundaries, chooseLevel } from './boundaries.js';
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

/** Collects one city from all sources and checks it. Stores nothing. */
export async function collectCity({ city, fields, grid, pbfFileName, sources }, logger) {
    const boundaries = await loadBoundaries(city);
    const chosen = chooseLevel(boundaries, polygons => residentsIn(grid, polygons));
    // Without a usable division the city is kept whole: invented borders would look like real districts.
    const divided = chosen.level !== null;
    const parts = divided ? withUniqueNames(chosen.districts) : [{ name: city.name, geojson: boundaries.city }];
    logger.log(divided ? `Районів: ${parts.length} (рівень ${chosen.level} в OSM)` : `Повного поділу на райони немає (${Math.round(chosen.coverage * 100)} % мешканців), місто зібрано цілим`, 'INFO');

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
        row.city_population = city.population;
    });

    const coverage = { level: chosen.level, share: chosen.coverage };
    const [first = {}] = rows;
    const problems = findProblems({ city: { salary: first.average_salary, unemployment: first.unemployment_rate }, rows, coverage });
    return { city, coverage, rows, geojson: parts.map(part => part.geojson), problems, state: cityState(problems) };
}
