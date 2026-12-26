import fs from 'node:fs/promises';
import * as turf from '@turf/turf';
import proj4 from 'proj4';

// Census 2021 of GUS: residents in every square kilometre of the European grid.
const ETRS_LAEA = '+proj=laea +lat_0=52 +lon_0=10 +x_0=4321000 +y_0=3210000 +ellps=GRS80 +units=m +no_defs';
const CELL = 1000;
const SAMPLES = 10;

/** File made by scripts/build-population-grid.mjs: "easting,northing,residents" with the corner in kilometres. */
export async function loadPopulationGrid(filePath) {
    const cells = new Map();
    for (const line of (await fs.readFile(filePath, 'utf8')).split('\n')) {
        const [east, north, residents] = line.split(',');
        if (residents) cells.set(`${east},${north}`, Number(residents));
    }
    return cells;
}

/** Key of the census cell at [lon, lat]. */
export function gridCellOf(coord) {
    const [east, north] = proj4('WGS84', ETRS_LAEA, coord);
    return `${Math.floor(east / CELL)},${Math.floor(north / CELL)}`;
}

/** Residents inside every polygon; a cell on a border is divided by a 10 × 10 sample of its area. */
export function residentsIn(cells, polygons) {
    const totals = polygons.map(() => 0);
    if (polygons.length === 0) return totals;
    const boxes = polygons.map(polygon => turf.bbox(polygon));
    const [west, south, east, north] = turf.bbox(turf.featureCollection(polygons));
    const corners = [[west, south], [west, north], [east, south], [east, north]].map(corner => proj4('WGS84', ETRS_LAEA, corner));
    const range = (axis) => {
        const values = corners.map(corner => corner[axis] / CELL);
        return [Math.floor(Math.min(...values)) - 1, Math.ceil(Math.max(...values)) + 1];
    };
    const [[fromE, toE], [fromN, toN]] = [range(0), range(1)];

    for (let e = fromE; e <= toE; e++) for (let n = fromN; n <= toN; n++) {
        const residents = cells.get(`${e},${n}`);
        if (!residents) continue;
        for (let sample = 0; sample < SAMPLES ** 2; sample++) {
            const offset = (index) => (index + 0.5) * CELL / SAMPLES;
            const point = proj4(ETRS_LAEA, 'WGS84', [e * CELL + offset(sample % SAMPLES), n * CELL + offset(Math.floor(sample / SAMPLES))]);
            const index = polygons.findIndex((polygon, i) => point[0] >= boxes[i][0] && point[0] <= boxes[i][2]
                && point[1] >= boxes[i][1] && point[1] <= boxes[i][3] && turf.booleanPointInPolygon(point, polygon));
            if (index !== -1) totals[index] += residents / SAMPLES ** 2;
        }
    }
    return totals.map(Math.round);
}

/** The census is from 2021, so the shares of the districts are applied to the current population of the city. */
export function scaleToCity(residents, cityPopulation) {
    const sum = residents.reduce((total, value) => total + value, 0);
    if (sum === 0 || !cityPopulation) return residents;
    return residents.map(value => Math.round(value * cityPopulation / sum));
}
