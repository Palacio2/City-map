import * as turf from '@turf/turf';

const DISTRICT_LEVELS = new Set(['9', '10', '11']);
const TOWN_OF_MIXED_GMINA = '4';

/** Ids met in any order, each kept once with its coordinates: plain maps of a million nodes would not fit the server. */
function createCoordinates(ids) {
    const sorted = Float64Array.from(ids).sort();
    const [lons, lats] = [new Float64Array(sorted.length).fill(NaN), new Float64Array(sorted.length)];
    const find = (id) => {
        let [low, high] = [0, sorted.length - 1];
        while (low <= high) {
            const middle = (low + high) >> 1;
            if (sorted[middle] === id) return middle;
            if (sorted[middle] < id) low = middle + 1; else high = middle - 1;
        }
        return -1;
    };
    return {
        set({ id, lon, lat }) { const index = find(id); if (index >= 0) [lons[index], lats[index]] = [lon, lat]; },
        get(id) { const index = find(id); return index < 0 || Number.isNaN(lons[index]) ? null : { lon: lons[index], lat: lats[index] }; },
    };
}

/**
 * Outlines of a city and of the districts around it from the map of the voivodeship, in the shape Overpass answers.
 * `forEachItem(visit)` reads the whole map once; relations, ways and nodes need one reading each.
 */
export async function findOutlines(forEachItem, { terc, name }, toFeature) {
    const isMixed = terc.endsWith(TOWN_OF_MIXED_GMINA);
    const cityCode = isMixed ? `${terc.slice(0, -1)}3` : terc;
    const relations = [];
    await forEachItem(item => {
        if (item.type !== 'relation' || item.tags?.boundary !== 'administrative') return;
        const { admin_level: level, name: title, 'teryt:terc': code } = item.tags;
        const isCity = code === cityCode;
        const isTown = isMixed && level === '8' && title === name;
        if (isCity || isTown || (DISTRICT_LEVELS.has(level) && title)) {
            relations.push({ id: item.id, tags: { name: title, admin_level: level }, isCity, isTown, ways: item.members.filter(({ type }) => type === 'way').map(({ id, role }) => ({ id, role })) });
        }
    });

    const ways = new Map(relations.flatMap(relation => relation.ways.map(({ id }) => [id, null])));
    await forEachItem(item => { if (item.type === 'way' && ways.has(item.id)) ways.set(item.id, item.refs ?? item.nodeRefs ?? []); });
    const nodes = createCoordinates(new Set([...ways.values()].flatMap(refs => refs ?? [])));
    await forEachItem(item => { if (item.type === 'node') nodes.set(item); });

    const withGeometry = ({ id, tags, ways: own }) => ({ type: 'relation', id, tags, members: own.flatMap(({ id: way, role }) =>
        ways.get(way) ? [{ type: 'way', role, geometry: ways.get(way).map(nodes.get) }] : []) });
    const found = relations.filter(relation => relation.isCity).map(withGeometry);
    const gmina = isMixed && found[0] && toFeature(found[0]);
    const city = !isMixed ? found[0] : gmina && relations.filter(relation => relation.isTown).map(withGeometry).find(town => {
        const feature = toFeature(town);
        return feature && turf.booleanPointInPolygon(turf.pointOnFeature(feature), gmina);
    });
    return { city: city ?? null, districts: relations.filter(({ tags, isCity, isTown }) => !isCity && !isTown && DISTRICT_LEVELS.has(tags.admin_level)).map(withGeometry) };
}
