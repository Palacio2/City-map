import fs from 'node:fs/promises';
import path from 'node:path';

// Every city publishes its strategic noise map in its own way, so they are added one by one.
const MAPS = {
    Bydgoszcz: { site: 'https://halas.mapy.bydgoszcz.pl', layers: { road: 'HDROG/layers/wskanikLDWNzasigimisja_5.js', rail: 'HSZYN/layers/wskanikLDWNzasigimisja_5.js', air: 'HLOTN/layers/wskanikLDWNzasigimisja_4.js' } },
};
const CELL = 5;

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
        const level = properties.ISOV1 ?? parseFloat(properties.Value);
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

/** Decibels at a point, or null when the city has no map here yet. */
export async function loadNoise(dataDirectory, city, plane, box) {
    const map = MAPS[city];
    if (!map) return null;
    const layers = [];
    for (const [name, file] of Object.entries(map.layers)) layers.push(drawNoise((await layerOf(dataDirectory, city, name, `${map.site}/${file}`)).features, plane, box));
    return (point) => Math.max(...layers.map(layer => layer(point)));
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
