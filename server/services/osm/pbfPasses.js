import fs from 'node:fs';
import { pipeline } from 'node:stream/promises';
import OsmPbfParser from 'osm-pbf-parser';
import through from 'through2';
import { matchedMetricCodes } from './osmMetrics.js';

async function forEachItem(filePath, visit) {
    await pipeline(fs.createReadStream(filePath), new OsmPbfParser(), through.obj((items, _encoding, next) => {
        try {
            for (const item of items) visit(item);
            next();
        } catch (error) { next(error); }
    }));
}

const isResidentialBuilding = (tags) => tags.building === 'residential' || tags.building === 'apartments';

/** First pass: ways only reference node IDs, so remember which coordinates are needed. */
export async function collectWays(filePath, metrics, scratch) {
    const amenityWays = scratch.array();
    const buildingWays = scratch.array();
    const neededNodeIds = scratch.map();

    await forEachItem(filePath, item => {
        if (item.type !== 'way' || !item.tags) return;
        const matchedMetrics = matchedMetricCodes(metrics, item);
        const isBuilding = isResidentialBuilding(item.tags);
        if (matchedMetrics.length === 0 && !isBuilding) return;

        const refs = item.nodeRefs || item.refs || [];
        if (matchedMetrics.length > 0) amenityWays.push({ refs, matchedMetrics });
        if (isBuilding) buildingWays.push({ refs });
        refs.forEach(ref => neededNodeIds.add(ref));
    });
    return { amenityWays, buildingWays, neededNodeIds };
}

/** Second pass: node POIs and the coordinates of nodes used by the collected ways. */
export async function collectNodes(filePath, metrics, neededNodeIds, scratch) {
    const pois = scratch.array();
    const nodeCoords = scratch.map();

    await forEachItem(filePath, item => {
        if (item.type !== 'node') return;
        if (neededNodeIds.has(item.id)) nodeCoords.set(item.id, [item.lon, item.lat]);
        const matchedMetrics = matchedMetricCodes(metrics, item);
        if (matchedMetrics.length > 0) pois.push({ coord: [item.lon, item.lat], matchedMetrics });
    });
    return { pois, nodeCoords };
}
