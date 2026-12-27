import fs from 'node:fs/promises';
import path from 'node:path';
import proj4 from 'proj4';

// Cities whose own, newer map is known. Every city publishes it in its own way, so they are added one by one.
const MAPS = {
    Bydgoszcz: { year: 2021, site: 'https://halas.mapy.bydgoszcz.pl', layers: { road: 'HDROG/layers/wskanikLDWNzasigimisja_5.js', rail: 'HSZYN/layers/wskanikLDWNzasigimisja_5.js', air: 'HLOTN/layers/wskanikLDWNzasigimisja_4.js' } },
};
const CELL = 5;

// The state collection of the maps of 2017: free of charge, without limits of use, cities from 100 thousand residents.
const STATE_SERVICE = 'https://iip.ekoportal.gov.pl/geoserver';
const STATE_LAYERS = {
    road: 'DF4_8_AggRoad2017Lden:PL_a_AggRoad2017_Lden_polygon',
    rail: 'DF4_8_AggRail2017Lden:PL_a_AggRail2017_Lden_Polygon',
    air: 'DF4_8_AggAir2017Lden:PL_a_Aggair2017_Lden',
};
// Degrees come rounded to ten metres, so the coordinates are taken in metres of the Polish grid.
const POLISH_GRID = '+proj=tmerc +lat_0=0 +lon_0=19 +k=0.9993 +x_0=500000 +y_0=-5300000 +ellps=GRS80 +units=m +no_defs';
const toDegrees = proj4(POLISH_GRID, 'WGS84');
// Without any of these levels the map is unfinished, and a loud street would look quiet: Wrocław has no 55, Kielce no 65.
const REQUIRED_LEVELS = [55, 60, 65, 70];
// Everything under 55 counts as quiet.
const LEVELS = [...REQUIRED_LEVELS, 75, 80, 85];
// Contours have a point every few centimetres, too many for the memory of the server; the grid is much coarser.
const POINT_STEP = 1.5;
// Only a few main roads of the city were mapped.
const UNFINISHED = new Set(['Wałbrzych']);
const STATE_YEAR = 2017;
/** Districts that joined the city after its map was drawn: silence there would only mean that nobody measured. */
const JOINED_LATER = { Rzeszów: ['Matysówka', 'Pogwizdów Nowy', 'Miłocin - św. Huberta'] };

async function layerOf(dataDirectory, city, name, url) {
    const file = path.join(dataDirectory, `noise-${city.toLowerCase()}-${name}.json`);
    try { return JSON.parse(await fs.readFile(file, 'utf8')); } catch { /* Not downloaded yet. */ }
    const response = await fetch(url, { signal: AbortSignal.timeout(120_000) });
    if (!response.ok) throw new Error(`карта шуму: сервер відповів ${response.status}`);
    const script = await response.text();
    const json = script.slice(script.indexOf('{'), script.lastIndexOf('}') + 1);
    const layer = JSON.parse(json);
    await fs.writeFile(file, json);
    return layer;
}

/** Draws the polygons of a layer on a grid row by row; the loudest value wins. */
export function drawNoise(features, plane, [west, south, east, north]) {
    const [width, height] = [Math.ceil((east - west) / CELL), Math.ceil((north - south) / CELL)];
    const values = new Uint8Array(width * height);
    for (const { geometry, properties } of features) {
        const level = properties.db_low ?? properties.ISOV1 ?? parseFloat(properties.Value);
        for (const polygon of geometry?.type === 'Polygon' ? [geometry.coordinates] : geometry?.coordinates ?? []) {
            const rows = new Map();
            for (const ring of polygon) {
                const points = ring.map(plane);
                for (let i = 1; i < points.length; i++) {
                    const [low, high] = points[i - 1][1] <= points[i][1] ? [points[i - 1], points[i]] : [points[i], points[i - 1]];
                    if (low[1] === high[1]) continue;
                    for (let row = Math.max(0, Math.ceil((low[1] - south) / CELL - 0.5)); row < height && south + (row + 0.5) * CELL < high[1]; row++) {
                        const y = south + (row + 0.5) * CELL;
                        const crossing = low[0] + (y - low[1]) * (high[0] - low[0]) / (high[1] - low[1]);
                        const list = rows.get(row);
                        if (list) list.push(crossing); else rows.set(row, [crossing]);
                    }
                }
            }
            for (const [row, crossings] of rows) {
                crossings.sort((a, b) => a - b);
                for (let i = 0; i + 1 < crossings.length; i += 2) {
                    const last = Math.min(width - 1, Math.floor((crossings[i + 1] - west) / CELL - 0.5));
                    for (let column = Math.max(0, Math.ceil((crossings[i] - west) / CELL - 0.5)); column <= last; column++) {
                        const at = row * width + column;
                        if (values[at] < level) values[at] = level;
                    }
                }
            }
        }
    }
    return ([x, y]) => {
        const [column, row] = [Math.floor((x - west) / CELL), Math.floor((y - south) / CELL)];
        return column < 0 || row < 0 || column >= width || row >= height ? 0 : values[row * width + column];
    };
}

function thinRing(ring) {
    const kept = [];
    for (const [x, y] of ring) {
        const last = kept.at(-1);
        if (!last || Math.hypot(x - last[0], y - last[1]) >= POINT_STEP) kept.push([Math.round(x * 10) / 10, Math.round(y * 10) / 10]);
    }
    kept.push(kept[0]);
    return kept;
}

/** One level → one feature per polygon of the map, with fewer points. */
async function stateLevel(layer, city, level) {
    const query = new URLSearchParams({
        service: 'WFS', version: '2.0.0', request: 'GetFeature', outputFormat: 'application/json',
        typeNames: layer, propertyName: 'geom,db_low', cql_filter: `agglomerat='${city.replaceAll("'", "''")}' AND db_low=${level}`,
    });
    const response = await fetch(`${STATE_SERVICE}/${layer.split(':')[0]}/wfs?${query}`, { signal: AbortSignal.timeout(180_000) });
    if (!response.ok) throw new Error(`карта шуму: сервер відповів ${response.status}`);
    return (await response.json()).features.filter(({ geometry }) => geometry).map(({ geometry: { type, coordinates } }) => ({
        properties: { db_low: level },
        geometry: { type: 'MultiPolygon', coordinates: (type === 'Polygon' ? [coordinates] : coordinates).map(polygon => polygon.map(thinRing)) },
    }));
}

/** Level by level: a whole city at once takes gigabytes. */
async function stateFeatures(layer, city) {
    const features = [];
    for (const level of LEVELS) features.push(...await stateLevel(layer, city, level));
    return features;
}

/** Layers of the state map, or null for a city that is not on it or is mapped only in part. */
async function loadStateMap(dataDirectory, city) {
    if (UNFINISHED.has(city)) return null;
    const file = path.join(dataDirectory, `noise-2017-${city.toLowerCase().replaceAll(' ', '-')}.json`);
    try { return JSON.parse(await fs.readFile(file, 'utf8')); } catch { /* Not downloaded yet. */ }
    const road = await stateFeatures(STATE_LAYERS.road, city);
    const levels = new Set(road.map(({ properties }) => properties.db_low));
    if (!REQUIRED_LEVELS.every(level => levels.has(level))) return null;
    const layers = [road, await stateFeatures(STATE_LAYERS.rail, city), await stateFeatures(STATE_LAYERS.air, city)];
    await fs.writeFile(file, JSON.stringify(layers));
    return layers;
}

const loudestOf = (layers) => (point) => Math.max(...layers.map(layer => layer(point)));

/** Decibels at a point by the state map of 2017, or null when the city is not on it. */
async function loadStateNoise(dataDirectory, city, plane, box) {
    const layers = await loadStateMap(dataDirectory, city);
    return layers && loudestOf(layers.map(features => drawNoise(features, ([x, y]) => plane(toDegrees.forward([x, y])), box)));
}

/** The year of the map that loadNoise takes, and whether the district was on it. */
export const noiseYear = (city) => MAPS[city]?.year ?? STATE_YEAR;
export const isOnNoiseMap = (city, district) => Boolean(MAPS[city]) || !JOINED_LATER[city]?.includes(district);

/** Decibels at a point, or null when there is no map of the city. */
export async function loadNoise(dataDirectory, city, plane, box) {
    const map = MAPS[city];
    if (!map) return loadStateNoise(dataDirectory, city, plane, box);
    const layers = [];
    for (const [name, file] of Object.entries(map.layers)) layers.push(drawNoise((await layerOf(dataDirectory, city, name, `${map.site}/${file}`)).features, plane, box));
    return loudestOf(layers);
}

/** The loudest side of a building: points every eight metres along the walls, four metres outside. */
export function loudestSide({ ring, point }, noiseAt) {
    let loudest = 0;
    for (let i = 0; i < ring.length; i++) {
        const [a, b] = [ring[i], ring[(i + 1) % ring.length]];
        const steps = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 8));
        for (let step = 0; step < steps; step++) {
            const share = (step + 0.5) / steps;
            const [x, y] = [a[0] + share * (b[0] - a[0]), a[1] + share * (b[1] - a[1])];
            const length = Math.hypot(x - point[0], y - point[1]) || 1;
            loudest = Math.max(loudest, noiseAt([x + (x - point[0]) / length * 4, y + (y - point[1]) / length * 4]));
        }
    }
    return loudest;
}
