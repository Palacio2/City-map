import { boxOf, inBox, inRing } from '../services/walking/geometry.js';
import { readCityMap } from '../services/walking/cityMap.js';
import { findHomes, isHomeObject } from '../services/walking/homes.js';
import { gridCellOf } from './populationGrid.js';

const OUTSIDE = 'outside';

const polygonsOf = ({ geometry = null, ...own }) => {
    const { type, coordinates } = geometry ?? own;
    return type === 'Polygon' ? [coordinates] : coordinates;
};

/** People of every census cell shared between its homes by their size, then summed by district. */
export function shareCells(homes, cells) {
    const weights = new Map();
    for (const { cell, weight } of homes) weights.set(cell, (weights.get(cell) ?? 0) + weight);
    const totals = new Map();
    for (const { cell, weight, district } of homes) totals.set(district, (totals.get(district) ?? 0) + (cells.get(cell) ?? 0) * weight / weights.get(cell));
    return totals;
}

/**
 * Residents of every boundary. A census cell is a whole square kilometre, so dividing it by area alone settled factories and
 * forests with people of the neighbouring blocks: Rudniki in Gdańsk had 5,941 residents instead of 873.
 */
export async function residentsByHomes(mapFile, boundaries, cells) {
    const polygons = boundaries.map(polygonsOf);
    const { objects, plane, unplane } = await readCityMap(mapFile, polygons, ({ tags }) => isHomeObject({ tags }));
    const shapes = polygons.map(parts => parts.map(rings => rings.map(ring => ring.map(plane))));
    const boxes = shapes.map(parts => boxOf(parts.flatMap(([outer]) => outer)));
    const districtOf = (point) => {
        const index = shapes.findIndex((parts, i) => inBox(point, boxes[i]) && parts.some(([outer, ...holes]) => inRing(point, outer) && !holes.some(hole => inRing(point, hole))));
        // Neighbours beyond the border live in the same cells and take their share.
        return index < 0 ? OUTSIDE : `${index}`;
    };
    const homes = findHomes(objects, districtOf).map(({ point, weight, district }) => ({ cell: gridCellOf(unplane(point)), weight, district }));
    const totals = shareCells(homes, cells);
    return boundaries.map((_, index) => Math.round(totals.get(`${index}`) ?? 0));
}
