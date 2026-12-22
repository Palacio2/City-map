import * as turf from '@turf/turf';
import RBush from 'rbush';
import { normalizeBoundary } from './geometry.js';

/** Spatial index over district boundaries; unusable boundaries are reported and skipped. */
export function createDistrictIndex(districtsData, logger) {
    const districts = [];
    for (const { district_id: id, name, geojson } of districtsData) {
        const boundary = normalizeBoundary(geojson);
        if (!boundary) {
            logger(`Межа району "${name}" не є полігоном, район пропущено`, 'WARNING');
            continue;
        }
        if (boundary.repaired) logger(`Межа району "${name}" не замкнена, контур замкнено автоматично`, 'WARNING');
        districts.push({ id, name, polygon: boundary.polygon, areaSqm: turf.area(boundary.polygon) });
    }

    const tree = new RBush();
    tree.load(districts.map(district => {
        const [minX, minY, maxX, maxY] = turf.bbox(district.polygon);
        return { minX, minY, maxX, maxY, district };
    }));

    return {
        districts,
        /** @param {[number, number]} coord [lon, lat] */
        find([lon, lat]) {
            const point = turf.point([lon, lat]);
            return tree.search({ minX: lon, minY: lat, maxX: lon, maxY: lat })
                .find(({ district }) => turf.booleanPointInPolygon(point, district.polygon))?.district;
        },
    };
}
