import { boxOf, inBox, inRing } from './geometry.js';
import { readCityMap } from './cityMap.js';
import { createNetwork, isWalkable } from './network.js';
import { findHomes, isHomeObject } from './homes.js';
import { GREEN_LIMIT, isGreen, isStop, PLACES } from './places.js';
import { isOnNoiseMap, loadNoise, loudestSide, noiseYear } from './noiseMaps.js';
import { loadTimetable } from './timetables.js';
import { priceScores, toDetails } from './scores.js';

const STOP_LIMIT = 400;
const LINES_LIMIT = 500;
const STOP_SNAP = 150;
/** Trips an hour one way and lines nearby that count as complete freedom. */
const FULL_SERVICE = { trips: 12, lines: 6 };
/** Decibels of the loudest side: silence of a house in the forest and a busy street. */
const NOISE = { calm: 50, unbearable: 70, quiet: 55, loud: 65 };
const NOISE_SHARES = new Set(['calm', 'quiet', 'loud']);
// Fewer mapped homes say more about the map than about the district.
const MIN_HOMES = 20;

/** Chosen by tags alone; the size of a park or a pool is known only later. */
const isNeeded = (item) => {
    const object = { tags: item.tags, isNode: item.type === 'node', rings: [], area: Infinity };
    return isWalkable(object) || isHomeObject(object) || isStop(object) || isGreen(object) || Object.values(PLACES).some(({ matches }) => matches(object));
};

const polygonsOf = ({ geometry = null, ...own }) => {
    const { type, coordinates } = geometry ?? own;
    return type === 'Polygon' ? [coordinates] : coordinates;
};

function createDistrictFinder(districts, plane) {
    const shapes = districts.map(({ id, geojson }) => {
        const polygons = polygonsOf(geojson).map(rings => rings.map(ring => ring.map(plane)));
        return { id, polygons, box: boxOf(polygons.flatMap(([outer]) => outer)) };
    });
    const find = (point) => shapes.find(({ polygons, box }) => inBox(point, box)
        && polygons.some(([outer, ...holes]) => inRing(point, outer) && !holes.some(hole => inRing(point, hole))))?.id;
    return { find, box: boxOf(shapes.flatMap(({ box }) => [[box[0], box[1]], [box[2], box[3]]])) };
}

/** Entrances of parks and forests: points of the network inside them or right at the edge. */
function greenEntrances(objects, network) {
    const found = new Map();
    for (const { rings } of objects.filter(isGreen)) {
        for (const ring of rings) {
            const box = boxOf(ring);
            for (const node of network.nodesIn(box)) if (!found.has(node) && inBox(network.points[node], box) && inRing(network.points[node], ring)) found.set(node, { node, length: 0 });
            for (const point of ring) {
                const entrance = network.enter(point, 40);
                if (entrance && !found.has(entrance.node)) found.set(entrance.node, entrance);
            }
        }
    }
    return [...found.values()];
}

/** Trips and lines within a walk of every home; a trip that passes several stops counts once. */
function serviceNear(homes, timetable, plane, network) {
    const near = homes.map(() => []);
    const homesAt = new Map();
    homes.forEach(({ entry }, home) => { if (entry) homesAt.set(entry.node, [...(homesAt.get(entry.node) ?? []), home]); });
    timetable.stops.forEach((stop, index) => {
        const entrance = network.enter(plane(stop.coord), STOP_SNAP);
        if (!entrance) return;
        for (const [node, length] of network.around(entrance, LINES_LIMIT)) {
            for (const home of homesAt.get(node) ?? []) if (length + homes[home].entry.length <= LINES_LIMIT) near[home].push(index);
        }
    });
    // Some carriers publish only the coming working days.
    const hasSaturday = timetable.stops.some(({ saturday }) => saturday.length > 0);
    // Marks instead of sets: thousands of trips are counted anew for tens of thousands of homes.
    const seenTrip = new Int32Array(timetable.lineOf.length);
    const lineNumbers = new Map([...new Set(timetable.lineOf)].map((line, number) => [line, number]));
    const lineOfTrip = Int32Array.from(timetable.lineOf, line => lineNumbers.get(line));
    const seenLine = new Int32Array(lineNumbers.size);
    let mark = 0;
    const count = (stops, day) => {
        mark++;
        const found = { trips: 0, lines: 0 };
        for (const stop of stops) {
            for (const trip of timetable.stops[stop][day]) {
                if (seenTrip[trip] === mark) continue;
                seenTrip[trip] = mark;
                found.trips++;
                if (seenLine[lineOfTrip[trip]] === mark) continue;
                seenLine[lineOfTrip[trip]] = mark;
                found.lines++;
            }
        }
        return found;
    };
    const perHour = (trips) => trips / timetable.hours / 2;
    const known = new Map();
    return near.map(stops => {
        const key = stops.join();
        if (!known.has(key)) {
            const weekday = count(stops, 'weekday');
            known.set(key, { weekday: perHour(weekday.trips), saturday: hasSaturday ? perHour(count(stops, 'saturday').trips) : null, lines: weekday.lines });
        }
        return known.get(key);
    });
}

function weightedMedian(values) {
    const sorted = [...values].sort((a, b) => a.value - b.value);
    let left = sorted.reduce((sum, { weight }) => sum + weight, 0) / 2;
    return sorted.find(({ weight }) => (left -= weight) <= 0)?.value ?? null;
}

/**
 * Scores of all districts of a city: [{ id, details }], see rating_details.
 * districts: [{ id, name, geojson, rent, sale }]; flats (price per square metre) and houses (whole price): [{ coord, price }].
 */
export async function scoreCity({ city, districts, mapFile, dataDirectory, flats = [], houses = [] }, log) {
    const { objects, plane, pointAt } = await readCityMap(mapFile, districts.map(({ geojson }) => polygonsOf(geojson)), isNeeded);
    const finder = createDistrictFinder(districts, plane);
    const homes = findHomes(objects, finder.find);
    const network = createNetwork(objects, pointAt);
    for (const home of homes) home.entry = network.enter(home.point);
    log(`${city}: житлових будинків ${homes.length}, точок пішохідної мережі ${network.points.length}`);

    /** Entrances of every kind of place; after this the map itself is not needed and its memory is freed. */
    const places = Object.fromEntries(Object.entries(PLACES).map(([key, { matches }]) => [key, objects.filter(matches).map(({ point }) => network.enter(point))]));
    const [green, stops] = [greenEntrances(objects, network), objects.filter(isStop).map(({ point }) => network.enter(point))];
    objects.length = 0;

    const timetable = await loadTimetable(dataDirectory, city).catch(error => { log(`Розклад: ${error.message}`); return null; });
    const noiseAt = await loadNoise(dataDirectory, city, plane, finder.box).catch(error => { log(`Шум: ${error.message}`); return null; });
    log(`Розклад: ${timetable ? `зупинок ${timetable.stops.length}` : 'немає'}; карта шуму: ${noiseAt ? 'є' : 'немає'}`);

    /** 1 for every home that has the place within the limit. */
    const within = (entrances, limit) => {
        const reach = network.distancesTo(entrances, limit);
        return homes.map(({ entry }) => entry && reach[entry.node] + entry.length <= limit ? 1 : 0);
    };
    const shares = Object.fromEntries(Object.entries(PLACES).map(([key, { limit }]) => [key, within(places[key], limit)]));
    shares.green = within(green, GREEN_LIMIT);
    shares.stop = within(timetable ? timetable.stops.map(({ coord }) => network.enter(plane(coord), STOP_SNAP)) : stops, STOP_LIMIT);
    const service = timetable && serviceNear(homes, timetable, plane, network);
    if (service) {
        shares.frequency = service.map(({ weekday }) => Math.sqrt(Math.min(1, weekday / FULL_SERVICE.trips)));
        shares.lines = service.map(({ lines }) => Math.min(1, lines / FULL_SERVICE.lines));
    }
    const noise = noiseAt && homes.map(home => loudestSide(home, noiseAt));
    if (noise) {
        shares.calm = noise.map(level => Math.max(0, Math.min(1, (NOISE.unbearable - level) / (NOISE.unbearable - NOISE.calm))));
        shares.quiet = noise.map(level => level < NOISE.quiet ? 1 : 0);
        shares.loud = noise.map(level => level >= NOISE.loud ? 1 : 0);
    }

    const byDistrict = new Map(districts.map(({ id }) => [id, []]));
    homes.forEach(({ district }, index) => byDistrict.get(district).push(index));
    const summaries = districts.map(({ id, name }) => {
        const own = byDistrict.get(id);
        if (own.length < MIN_HOMES) {
            log(`${name}: замало житлових будинків на карті (${own.length}), оцінок немає`);
            return {};
        }
        const total = own.reduce((sum, home) => sum + homes[home].weight, 0);
        const summary = Object.fromEntries(Object.entries(shares).filter(([key]) => !NOISE_SHARES.has(key) || isOnNoiseMap(city, name)).map(([key, values]) => [key, own.reduce((sum, home) => sum + values[home] * homes[home].weight, 0) / total]));
        if (service) for (const day of ['weekday', 'saturday']) if (service[0]?.[day] != null) summary[day] = weightedMedian(own.map(home => ({ value: service[home][day], weight: homes[home].weight })));
        if (summary.calm !== undefined) summary.noiseYear = noiseYear(city);
        return summary;
    });

    const salesOf = (sales) => {
        const found = new Map(districts.map(({ id }) => [id, []]));
        for (const { coord, price } of sales) found.get(finder.find(plane(coord)))?.push(price);
        return found;
    };
    const [flatSales, houseSales] = [salesOf(flats), salesOf(houses)];
    const prices = priceScores(districts.map(({ id, rent, sale }) => ({ rent, sale, flats: flatSales.get(id), houses: houseSales.get(id) })));
    const details = toDetails(summaries, prices);
    if (timetable?.source) for (const { transport } of details) if (transport.score !== null) transport.source = timetable.source;
    return districts.map(({ id, name }, index) => ({ id, name, homes: byDistrict.get(id).length, residents: Math.round(byDistrict.get(id).reduce((sum, home) => sum + homes[home].weight, 0)), details: details[index] }));
}
