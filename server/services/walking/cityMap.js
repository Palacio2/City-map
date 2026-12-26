import fs from 'node:fs';
import { pipeline } from 'node:stream/promises';
import OsmPbfParser from 'osm-pbf-parser';
import through from 'through2';
import { assembleRings } from '../osm/geometry.js';
import { boxOf, createInversePlane, createPlane, ringArea, ringCenter } from './geometry.js';

// Places just outside the city serve its residents too.
const MARGIN_DEGREES = 0.03;
const KEPT_TAGS = ['highway', 'building', 'building:levels', 'amenity', 'shop', 'leisure', 'tourism', 'landuse', 'natural', 'railway', 'addr:housenumber',
    'name', 'access', 'foot', 'area', 'sport', 'isced:level', 'office', 'industrial', 'historic'];

const keepTags = (tags) => Object.fromEntries(KEPT_TAGS.filter(key => tags[key]).map(key => [key, tags[key]]));

/** Numbers in one growing flat array: millions of small arrays would take several times more. */
function createList(ArrayType, capacity = 1 << 20) {
    let items = new ArrayType(capacity);
    let size = 0;
    return {
        push(value) {
            if (size === items.length) {
                const old = items;
                items = new ArrayType(size * 2);
                items.set(old);
            }
            items[size++] = value;
        },
        get: (index) => items[index],
        get size() { return size; },
        slice: (from, to) => items.subarray(from, to),
    };
}

/** Ids of an extract grow, so an object is found by binary search. */
function createIndex(what) {
    const ids = createList(Float64Array);
    return {
        add(id) {
            if (ids.size > 0 && id <= ids.get(ids.size - 1)) throw new Error(`карта OSM не впорядкована: ${what}`);
            ids.push(id);
        },
        find(id) {
            let low = 0;
            let high = ids.size - 1;
            while (low <= high) {
                const middle = (low + high) >> 1;
                const found = ids.get(middle);
                if (found === id) return middle;
                if (found < id) low = middle + 1; else high = middle - 1;
            }
            return -1;
        },
    };
}

/**
 * Reads the city once: the objects that `isNeeded` chooses by their tags, with geometry, and the nodes of streets.
 * Kerbs, garages and benches would only take memory, and the server has little of it.
 */
export async function readCityMap(filePath, polygons, isNeeded) {
    const isUsed = (item) => Boolean(item.tags) && isNeeded(item);
    const corners = polygons.flatMap(polygon => polygon.flatMap(rings => rings[0]));
    const [west, south, east, north] = boxOf(corners);
    const bounds = [west - MARGIN_DEGREES, south - MARGIN_DEGREES, east + MARGIN_DEGREES, north + MARGIN_DEGREES];
    const center = [(west + east) / 2, (south + north) / 2];
    const plane = createPlane(center);
    const [nodes, ways] = [createIndex('точки'), createIndex('лінії')];
    const [lons, lats] = [createList(Float64Array), createList(Float64Array)];
    const refs = createList(Int32Array);
    const wayStarts = createList(Int32Array);
    const objects = [];
    const taggedWays = [];
    const areas = [];

    const read = (item) => {
        if (item.type === 'node') {
            if (item.lon < bounds[0] || item.lon > bounds[2] || item.lat < bounds[1] || item.lat > bounds[3]) return;
            nodes.add(item.id);
            lons.push(item.lon);
            lats.push(item.lat);
            if (isUsed(item)) objects.push({ tags: keepTags(item.tags), point: plane([item.lon, item.lat]), isNode: true, area: 0 });
        } else if (item.type === 'way') {
            const known = (item.refs ?? item.nodeRefs ?? []).map(ref => nodes.find(ref)).filter(index => index >= 0);
            if (known.length === 0) return;
            ways.add(item.id);
            wayStarts.push(refs.size);
            for (const index of known) refs.push(index);
            if (isUsed(item)) taggedWays.push({ way: wayStarts.size - 1, tags: keepTags(item.tags) });
        } else if (item.tags?.type === 'multipolygon' && isUsed(item) && item.members.some(({ type, id }) => type === 'way' && ways.find(id) >= 0)) {
            areas.push({ tags: keepTags(item.tags), outer: item.members.filter(({ type, role }) => type === 'way' && role !== 'inner').map(({ id }) => ways.find(id)).filter(way => way >= 0) });
        }
    };
    await pipeline(fs.createReadStream(filePath), new OsmPbfParser(), through.obj((items, _encoding, next) => {
        try {
            for (const item of items) read(item);
            next();
        } catch (error) { next(error); }
    }));

    const pointAt = (index) => plane([lons.get(index), lats.get(index)]);
    const refsOf = (way) => refs.slice(wayStarts.get(way), way + 1 < wayStarts.size ? wayStarts.get(way + 1) : refs.size);
    for (const { way, tags } of taggedWays) {
        const own = refsOf(way);
        const line = Array.from(own, pointAt);
        const isClosed = own[0] === own.at(-1) && line.length > 3;
        objects.push({ tags, point: ringCenter(line), refs: tags.highway && own, rings: isClosed && !tags.highway ? [line] : null, area: isClosed ? ringArea(line) : 0 });
    }
    for (const { tags, outer } of areas) {
        const rings = assembleRings(outer.map(way => Array.from(refsOf(way)))).map(ring => ring.map(pointAt)).filter(ring => ring.length > 3);
        if (rings.length > 0) objects.push({ tags, point: ringCenter(rings[0]), rings, area: rings.reduce((sum, ring) => sum + ringArea(ring), 0) });
    }
    return { objects, plane, unplane: createInversePlane(center), pointAt };
}
