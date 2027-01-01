import fs from 'node:fs';
import { pipeline } from 'node:stream/promises';
import OsmPbfParser from 'osm-pbf-parser';
import through from 'through2';
import { matchedMetricCodes } from './osmMetrics.js';

export async function forEachItem(filePath, visit) {
    await pipeline(fs.createReadStream(filePath), new OsmPbfParser(), through.obj((items, _encoding, next) => {
        try {
            for (const item of items) visit(item);
            next();
        } catch (error) { next(error); }
    }));
}

const isResidentialBuilding = (tags) => tags.building === 'residential' || tags.building === 'apartments';

const AREA_RELATIONS = new Set(['multipolygon', 'boundary', 'site']);

/** First pass: large parks, campuses and blocks with courtyards only name the ways of their outline. */
export async function collectRelations(filePath, metrics, scratch) {
    const relations = scratch.array();
    // Few thousand ids at most, and every way of the extract is checked against them.
    const memberWayIds = new Set();

    await forEachItem(filePath, item => {
        if (item.type !== 'relation' || !AREA_RELATIONS.has(item.tags?.type)) return;
        const matchedMetrics = matchedMetricCodes(metrics, item);
        const isBuilding = isResidentialBuilding(item.tags);
        if (matchedMetrics.length === 0 && !isBuilding) return;

        const ways = item.members.filter(member => member.type === 'way');
        const inner = ways.filter(member => member.role === 'inner').map(member => member.id);
        const outer = ways.filter(member => member.role !== 'inner').map(member => member.id);
        if (outer.length === 0) return;
        relations.push({ outer, inner, matchedMetrics, isBuilding });
        ways.forEach(member => memberWayIds.add(member.id));
    });
    return { relations, memberWayIds };
}

/** Second pass: ways only reference node IDs, so remember which coordinates are needed. */
export async function collectWays(filePath, metrics, memberWayIds, scratch) {
    const amenityWays = scratch.array();
    const buildingWays = scratch.array();
    const memberWays = scratch.map();
    const neededNodeIds = scratch.map();

    await forEachItem(filePath, item => {
        if (item.type !== 'way') return;
        const isMember = memberWayIds.has(item.id);
        const matchedMetrics = matchedMetricCodes(metrics, item);
        const isBuilding = Boolean(item.tags) && isResidentialBuilding(item.tags);
        if (matchedMetrics.length === 0 && !isBuilding && !isMember) return;

        const refs = item.nodeRefs || item.refs || [];
        if (isMember) memberWays.set(item.id, { refs, matchedMetrics, isBuilding });
        if (matchedMetrics.length > 0) amenityWays.push({ refs, matchedMetrics });
        if (isBuilding) buildingWays.push({ refs });
        refs.forEach(ref => neededNodeIds.add(ref));
    });
    return { amenityWays, buildingWays, memberWays, neededNodeIds };
}

/** Third pass: node POIs and the coordinates of nodes used by the collected ways. */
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
