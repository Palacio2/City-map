import { createParserScratch } from './parserScratch.js';
import { LOGS } from '../config/logTemplates.js';
import { buildOsmMetrics } from './osm/osmMetrics.js';
import { collectRelations, collectWays, collectNodes } from './osm/pbfPasses.js';
import { wayCenter, buildingFootprint, relationFootprint } from './osm/geometry.js';
import { createDistrictIndex } from './osm/districtIndex.js';
import { createDistrictTotals, addPoi, logDistrictTotals } from './osm/districtTotals.js';

export async function processLocalOsmData(filePath, districtsData, fieldsConfig, logger = () => {}) {
    const metrics = buildOsmMetrics(fieldsConfig);
    if (metrics.length === 0) {
        logger(LOGS.ERR_CRITICAL('No valid OSM rules found in config'), 'ERROR');
        return {};
    }

    logger(LOGS.OSM_START(filePath), 'INFO');
    const index = createDistrictIndex(districtsData, logger);
    const results = createDistrictTotals(index.districts, metrics);

    const scratch = createParserScratch();
    try {
        let startedAt = Date.now();
        const { relations, memberWayIds } = await collectRelations(filePath, metrics, scratch);
        const { amenityWays, buildingWays, memberWays, neededNodeIds } = await collectWays(filePath, metrics, memberWayIds, scratch);
        logger(LOGS.OSM_PASS_1(amenityWays.length, Date.now() - startedAt), 'INFO');

        startedAt = Date.now();
        const { pois, nodeCoords } = await collectNodes(filePath, metrics, neededNodeIds, scratch);
        logger(LOGS.OSM_PASS_2(nodeCoords.size, Date.now() - startedAt), 'INFO');

        const mergeMeters = Object.fromEntries(metrics.map(metric => [metric.db, metric.mergeMeters]));
        const countPoi = (poi) => {
            const district = index.find(poi.coord);
            if (district) addPoi(results[district.id], poi, mergeMeters);
        };
        for (const poi of pois) countPoi(poi);
        for (const { refs, matchedMetrics } of amenityWays) {
            const coord = wayCenter(refs, nodeCoords);
            if (coord) countPoi({ coord, matchedMetrics });
        }
        for (const { refs } of buildingWays) {
            const building = buildingFootprint(refs, nodeCoords);
            const district = building && index.find(building.coord);
            if (district) results[district.id].residential_area_sqm += building.area;
        }
        for (const { outer, inner, matchedMetrics, isBuilding } of relations) {
            const resolve = ids => ids.map(id => memberWays.get(id)).filter(Boolean);
            const outerWays = resolve(outer);
            // The outline is often tagged as well and is already counted as a way.
            const uncounted = matchedMetrics.filter(metric => !outerWays.some(way => way.matchedMetrics.includes(metric)));
            const coord = uncounted.length > 0 && wayCenter(outerWays.flatMap(way => way.refs), nodeCoords);
            if (coord) countPoi({ coord, matchedMetrics: uncounted });

            if (!isBuilding || outerWays.some(way => way.isBuilding)) continue;
            const building = relationFootprint(outerWays.map(way => way.refs), resolve(inner).map(way => way.refs), nodeCoords);
            const district = building && index.find(building.coord);
            if (district) results[district.id].residential_area_sqm += building.area;
        }
    } finally { scratch.close(); }

    for (const totals of Object.values(results)) logDistrictTotals(totals, metrics, logger);
    return results;
}
