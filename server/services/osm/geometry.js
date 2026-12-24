import * as turf from '@turf/turf';

// All coordinates here are GeoJSON order: [lon, lat].

const samePoint = (a, b) => a[0] === b[0] && a[1] === b[1];

const closeRing = (ring) => samePoint(ring[0], ring[ring.length - 1]) ? ring : [...ring, [...ring[0]]];

const resolveCoords = (refs, nodeCoords) => refs.map(ref => nodeCoords.get(ref)).filter(Boolean);

/** Average of the known nodes, or null when the extract contains none of them. */
export function wayCenter(refs, nodeCoords) {
    const coords = resolveCoords(refs, nodeCoords);
    if (coords.length === 0) return null;
    const sum = coords.reduce(([lon, lat], coord) => [lon + coord[0], lat + coord[1]], [0, 0]);
    return [sum[0] / coords.length, sum[1] / coords.length];
}

/** Footprint area and centre of a building way, or null when it is not a valid polygon. */
export function buildingFootprint(refs, nodeCoords) {
    const coords = resolveCoords(refs, nodeCoords);
    if (coords.length < 3) return null;
    try {
        const polygon = turf.polygon([closeRing(coords)]);
        return { coord: turf.centroid(polygon).geometry.coordinates, area: turf.area(polygon) };
    } catch {
        return null; // Degenerate building outline.
    }
}

/** Joins the ways of an outline end to end; pieces that never close are dropped. */
export function assembleRings(ways) {
    const pieces = ways.filter(refs => refs.length > 1).map(refs => [...refs]);
    const rings = [];
    while (pieces.length > 0) {
        const ring = pieces.pop();
        while (ring[0] !== ring.at(-1)) {
            const end = ring.at(-1);
            const next = pieces.findIndex(refs => refs[0] === end || refs.at(-1) === end);
            if (next === -1) break;
            const [refs] = pieces.splice(next, 1);
            ring.push(...(refs[0] === end ? refs : refs.reverse()).slice(1));
        }
        if (ring[0] === ring.at(-1)) rings.push(ring);
    }
    return rings;
}

/** Footprint of a building with courtyards: every outer ring minus the inner ones. */
export function relationFootprint(outerWays, innerWays, nodeCoords) {
    const measure = ways => assembleRings(ways).map(ring => buildingFootprint(ring, nodeCoords)).filter(Boolean);
    const outer = measure(outerWays);
    if (outer.length === 0) return null;
    const sum = parts => parts.reduce((total, part) => total + part.area, 0);
    return { coord: outer[0].coord, area: Math.max(0, sum(outer) - sum(measure(innerWays))) };
}

/**
 * Imported boundaries may contain unclosed rings (Overpass exports do), which
 * make every point-in-polygon check throw. Returns null for non-area geometry.
 */
export function normalizeBoundary(geojson) {
    let value = geojson;
    if (typeof value === 'string') { try { value = JSON.parse(value); } catch { return null; } }
    const geometry = value?.type === 'Feature' ? value.geometry : value;
    const polygons = geometry?.type === 'Polygon' ? [geometry.coordinates]
        : geometry?.type === 'MultiPolygon' ? geometry.coordinates : [];

    let repaired = false;
    const closed = polygons.map(rings => {
        const valid = rings.filter(ring => ring.length > 0).map(ring => {
            const result = closeRing(ring);
            if (result !== ring) repaired = true;
            return result;
        });
        // Without its outer ring a polygon's holes would become area.
        return valid[0] === undefined || valid[0].length < 4 ? [] : valid.filter(ring => ring.length >= 4);
    }).filter(rings => rings.length > 0);
    if (closed.length === 0) return null;
    return { polygon: turf.multiPolygon(closed), repaired };
}
