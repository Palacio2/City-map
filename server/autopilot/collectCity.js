import { randomUUID } from 'node:crypto';
import path from 'node:path';
import { PARSER_CONFIG } from '../config/parserConfig.js';
import { collectDistrictRows } from '../services/parserCore.js';
import { loadBoundaries } from './boundaries.js';
import { loadCityParts, partsInside } from './cityParts.js';
import { divideCity } from './divideCity.js';
import { residentsIn, scaleToCity } from './populationGrid.js';
import { residentsByHomes } from './residents.js';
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

/** Prices and places of the given districts, { id, name, geojson }, from all sources: one row per district in the same order. */
export async function collectFigures({ city, districts, isWhole, fields, pbfFileName, sources, needsSales }, logger) {
    const officialParts = isWhole ? [] : await loadCityParts(city).catch(error => { logger.log(`BDOT10k: ${error.message}`, 'WARNING'); return []; });
    return collectDistrictRows({
        cityName: city.name,
        countryCode: 'PL',
        bdlUnit: { id: city.unitId, parentId: city.parentId },
        pbfFileName,
        enabledSources: sources,
        needsSales,
        districts: districts.map(({ id, name }) => ({ id, name })),
        districtsData: districts.map(({ id, name, geojson }) => ({ district_id: id, name, geojson })),
        ...(isWhole ? { propertyUrls: { [districts[0].id]: rentLink(city) ?? '' } } : { cityRentUrl: rentLink(city), districtAliases: partsInside(districts, officialParts) }),
    }, fields, logger);
}

/** Collects one city from all sources and checks it. Stores nothing. `keepWhole` skips the search for districts. */
export async function collectCity({ city, fields, grid, pbfFileName, sources, keepWhole = false }, logger) {
    const mapFile = path.join(PARSER_CONFIG.PATHS.DATA_DIR, pbfFileName);
    const boundaries = await loadBoundaries(city, mapFile, (message, status) => logger.log(message, status));
    const chosen = keepWhole ? { level: null, coverage: 0, districts: [] } : await divideCity(city, boundaries, polygons => residentsIn(grid, polygons), (message, status) => logger.log(message, status));
    // Without a usable division the city is kept whole: invented borders would look like real districts.
    const divided = chosen.level !== null;
    const parts = divided ? withUniqueNames(chosen.districts) : [{ name: city.name, geojson: boundaries.city }];
    logger.log(divided ? `Районів: ${parts.length} (джерело меж: ${chosen.level}, відомі райони охоплюють ${Math.round(chosen.coverage * 100)} % мешканців)` : `Повного поділу на райони немає (${Math.round(chosen.coverage * 100)} % мешканців), місто зібрано цілим`, 'INFO');

    const districts = parts.map(part => ({ id: randomUUID(), ...part }));
    // A silent register of prices fails the city, so it is collected the next night and not stored without prices.
    const rows = await collectFigures({ city, districts, isWhole: !divided, fields, pbfFileName, sources, needsSales: true }, logger);

    const estimates = divided
        ? scaleToCity(await residentsByHomes(mapFile, parts.map(part => part.geojson), grid), city.population)
        : [city.population];
    rows.forEach((row, index) => {
        const official = city.districts.find(({ name }) => name === row.district_name)?.population;
        row.population_estimate = divided ? official ?? estimates[index] : city.population;
        // Only a published figure goes here, the site marks all the others as an estimate.
        if (official || !divided) row.registered_population = row.population_estimate;
        row.city_population = city.population;
        row.average_salary = city.salary;
        row.unemployment_rate = city.unemployment;
    });

    const coverage = { level: chosen.level, share: chosen.coverage };
    const problems = findProblems({ city, rows, coverage });
    return { city, coverage, rows, geojson: parts.map(part => part.geojson), problems, state: cityState(problems) };
}
