import * as turf from '@turf/turf';
import { PARSER_CONFIG } from '../config/parserConfig.js';
import { queryOverpass } from '../services/sources/overpassClient.js';
import { assembleRings } from '../services/osm/geometry.js';
import { forEachItem } from '../services/osm/pbfPasses.js';
import { findOutlines } from './mapBoundaries.js';

const LEVELS = ['9', '10', '11'];
// With fewer units than this a finer level is preferred: Łódź has 5 former boroughs and 57 osiedla.
const ENOUGH_DISTRICTS = 10;
export const FULL_COVERAGE = 0.9;

const pointKey = ({ lon, lat }) => `${lon},${lat}`;

/** Overpass "out geom" relation → GeoJSON feature with holes; null when the outline does not close. */
export function relationFeature(relation) {
    const rings = (isInner) => {
        const ways = relation.members.filter(member => member.type === 'way' && member.geometry && (member.role === 'inner') === isInner);
        return assembleRings(ways.map(way => way.geometry.filter(Boolean).map(pointKey)))
            .filter(ring => ring.length >= 4)
            .map(ring => ring.map(key => key.split(',').map(Number)));
    };
    const polygons = rings(false).map(ring => [ring]);
    if (polygons.length === 0) return null;
    for (const hole of rings(true)) {
        polygons.find(([outer]) => turf.booleanPointInPolygon(hole[0], turf.polygon([outer])))?.push(hole);
    }
    return turf.feature(polygons.length === 1
        ? { type: 'Polygon', coordinates: polygons[0] }
        : { type: 'MultiPolygon', coordinates: polygons });
}

/**
 * Districts of one administrative level. A level is usable when its districts hold at least 90 % of the residents:
 * the area says little, because the boundary of Gdańsk includes the bay.
 */
export function chooseLevel(candidates, residentsOf) {
    const total = residentsOf([candidates.city])[0];
    const levels = LEVELS.map(level => {
        const districts = candidates.districts.filter(district => district.level === level);
        const residents = residentsOf(districts.map(district => district.geojson));
        return { level, districts, coverage: total > 0 ? residents.reduce((sum, value) => sum + value, 0) / total : 0 };
    }).filter(({ districts }) => districts.length >= 2);
    const full = levels.filter(({ coverage }) => coverage >= FULL_COVERAGE);
    return full.find(({ districts }) => districts.length >= ENOUGH_DISTRICTS) ?? full[0]
        ?? { level: null, districts: [], coverage: Math.max(0, ...levels.map(({ coverage }) => coverage)) };
}

/** Removes "Dzielnica IV " and "Osiedle " style prefixes that only repeat what the list already says. */
export const districtName = (name) => name.replace(/^dzielnica (?:[IVXLC]+|\d+)\s*[-–]?\s*/i, '').trim() || name;

async function askOverpass({ terc, name }) {
    const city = (await queryOverpass(PARSER_CONFIG.QUERIES.CITY_BOUNDARY(terc, name))).find(element => element.type === 'relation');
    return { city, districts: city ? await queryOverpass(PARSER_CONFIG.QUERIES.CITY_DISTRICTS(city.id)) : [] };
}

/** Outlines come from Overpass; when it is overloaded or refuses the server, from the map of the voivodeship, which takes minutes. */
export async function loadBoundaries({ terc, name }, mapFile, log = () => {}) {
    const outlines = await askOverpass({ terc, name }).catch(error => {
        if (!mapFile) throw error;
        log(`Overpass не відповів (${error.message}), межі беру з карти воєводства`, 'WARNING');
        return findOutlines(visit => forEachItem(mapFile, visit), { terc, name }, relationFeature);
    });
    const city = outlines.city && relationFeature(outlines.city);
    if (!city) throw new Error(`в OSM немає межі міста "${name}"`);
    const area = turf.area(city);
    const districts = outlines.districts.flatMap(element => {
        const geojson = relationFeature(element);
        // The area query also returns neighbours that share a border with the city.
        if (!geojson || turf.area(geojson) > area * 0.95 || !turf.booleanPointInPolygon(turf.pointOnFeature(geojson), city)) return [];
        return [{ name: districtName(element.tags.name), level: element.tags.admin_level, geojson }];
    });
    return { city, districts };
}
