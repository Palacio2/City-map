import { boxOf, createGrid, inBox, inRing } from './geometry.js';

const HOUSES = new Set(['house', 'detached', 'semidetached_house', 'bungalow', 'terrace']);
const BUSINESS_LAND = /^(industrial|commercial|retail|railway|military)$/;
const OTHER_USE = ['amenity', 'shop', 'office', 'industrial', 'historic', 'tourism'];
const MIN_AREA = 35;
const BLOCK_AREA = 220;
const MAX_UNTYPED_AREA = 3500;
const MAX_LEVELS = 40;
/** Square metres of a building per resident; checked against the registered residents of Bydgoszcz. */
const BLOCK = { levels: 4, perPerson: 40 };
const HOUSE = { levels: 1.6, perPerson: 73, maxArea: 180 };

/** Everything findHomes looks at. */
export const isHomeObject = ({ tags }) => ['apartments', 'residential', 'yes'].includes(tags.building) || HOUSES.has(tags.building)
    || Boolean(tags['addr:housenumber']) || BUSINESS_LAND.test(tags.landuse ?? '');

/** 'block', 'house' or null when nobody lives there. A building without a type counts only with an address. */
function kindOf({ tags, area }, hasAddress, isBusiness) {
    const levels = Number(tags['building:levels']) || 0;
    const type = tags.building;
    if (type === 'apartments') return 'block';
    if (HOUSES.has(type)) return 'house';
    if (type === 'residential') return area > BLOCK_AREA || levels >= 3 ? 'block' : 'house';
    if (type !== 'yes' || area >= MAX_UNTYPED_AREA || OTHER_USE.some(key => tags[key]) || !hasAddress() || isBusiness()) return null;
    return levels >= 3 || (area > BLOCK_AREA && !levels) ? 'block' : 'house';
}

/** Residential buildings of the districts, weighted by the residents they can hold. */
export function findHomes(objects, findDistrict) {
    const addresses = createGrid(100);
    const business = [];
    for (const object of objects) {
        if (object.isNode && object.tags['addr:housenumber']) addresses.add(object.point[0], object.point[1], object.point);
        if (object.rings && BUSINESS_LAND.test(object.tags.landuse ?? '')) business.push({ ring: object.rings[0], box: boxOf(object.rings[0]) });
    }
    const homes = [];
    for (const object of objects) {
        if (!object.tags.building || !object.rings || object.area < MIN_AREA) continue;
        const [ring] = object.rings;
        const box = boxOf(ring);
        const hasAddress = () => {
            if (object.tags['addr:housenumber']) return true;
            for (const point of addresses.inside(box)) if (inBox(point, box) && inRing(point, ring)) return true;
            return false;
        };
        const isBusiness = () => business.some(land => inBox(object.point, land.box) && inRing(object.point, land.ring));
        const kind = kindOf(object, hasAddress, isBusiness);
        const district = kind && findDistrict(object.point);
        if (!district) continue;
        const { levels, perPerson, maxArea = Infinity } = kind === 'block' ? BLOCK : HOUSE;
        const floors = Math.min(Number(object.tags['building:levels']) || levels, MAX_LEVELS);
        homes.push({ point: object.point, ring, district, weight: Math.min(object.area, maxArea) * floors / perPerson });
    }
    return homes;
}
