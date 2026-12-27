import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { deflateRawSync } from 'node:zlib';
import { createNetwork } from './network.js';
import { createPlane } from './geometry.js';
import { findHomes } from './homes.js';
import { drawNoise, isOnNoiseMap, loadNoise, loudestSide } from './noiseMaps.js';
import { priceScores, toDetails } from './scores.js';
import { csvCells, mergeTimetables, readTimetable, timetableLink } from './timetables.js';
import { houseSales } from '../../countries/pl/rcnService.js';

test('distance follows the streets, a separate yard is not an entrance', () => {
    const points = [[0, 0], [100, 0], [100, 100], [0, 100], [10, 95], [12, 95]];
    const objects = [{ tags: { highway: 'residential' }, refs: [0, 1, 2, 3] }, { tags: { highway: 'path' }, refs: [4, 5] }, { tags: { highway: 'motorway' }, refs: [0, 3] }];
    const network = createNetwork(objects, index => points[index]);
    const start = network.enter([0, -5]);
    assert.equal(start.length, 5);
    const reach = network.distancesTo([start], 1000);
    const end = network.enter([9, 96]);
    assert.deepEqual(network.points[end.node], [0, 100]);
    assert.equal(reach[end.node], 305);
    assert.equal(network.around(start, 200).has(end.node), false);
});

test('homes are weighted by floors; garages and buildings without an address are left out', () => {
    const square = (x, size) => [[x, 0], [x + size, 0], [x + size, size], [x, size], [x, 0]];
    const building = (x, size, tags) => ({ tags, rings: [square(x, size)], area: size * size, point: [x + size / 2, size / 2] });
    const homes = findHomes([
        building(0, 20, { building: 'apartments', 'building:levels': '10' }), building(100, 10, { building: 'house' }),
        building(200, 10, { building: 'garage' }), building(300, 10, { building: 'yes' }), building(400, 10, { building: 'yes', 'addr:housenumber': '1' }),
    ], () => 'd');
    assert.deepEqual(homes.map(home => home.point[0]), [10, 105, 405]);
    assert.equal(homes[0].weight, 100);
});

/** Stored and compressed files, as real archives mix them. */
function zipOf(files) {
    const [locals, directory] = [[], []];
    let offset = 0;
    Object.entries(files).forEach(([name, text], index) => {
        const method = index % 2 ? 8 : 0;
        const body = method ? deflateRawSync(Buffer.from(text)) : Buffer.from(text);
        const local = Buffer.alloc(30);
        local.writeUInt32LE(0x04034b50, 0);
        local.writeUInt16LE(name.length, 26);
        const entry = Buffer.alloc(46);
        entry.writeUInt32LE(0x02014b50, 0);
        entry.writeUInt16LE(method, 10);
        entry.writeUInt32LE(body.length, 20);
        entry.writeUInt16LE(name.length, 28);
        entry.writeUInt32LE(offset, 42);
        locals.push(local, Buffer.from(name), body);
        directory.push(entry, Buffer.from(name));
        offset += 30 + name.length + body.length;
    });
    const end = Buffer.alloc(22);
    end.writeUInt32LE(0x06054b50, 0);
    end.writeUInt16LE(Object.keys(files).length, 10);
    end.writeUInt32LE(offset, 16);
    return Buffer.concat([...locals, ...directory, end]);
}

test('a timetable gives the trips of an ordinary weekday, not of a holiday', async () => {
    const { stops, lineOf } = await readTimetable(zipOf({
        'routes.txt': 'route_id,route_short_name\nr,5\n',
        'trips.txt': 'route_id,service_id,trip_id\nr,work,a\nr,work,b\nr,holiday,c\nr,sat,s\n',
        'calendar_dates.txt': 'service_id,date,exception_type\nholiday,20261225,1\nwork,20261216,1\nsat,20261219,1\n',
        'stops.txt': '\uFEFFstop_id,stop_name,stop_lat,stop_lon\n1,"Rondo, ""Główne""",53.1,18\n2,Pusta,53.2,18\n',
        'stop_times.txt': 'trip_id,arrival_time,departure_time,stop_id,stop_sequence\na,08:00:00,08:00:00,1,1\nb,23:00:00,23:00:00,1,1\nc,08:00:00,08:00:00,1,1\ns,9:00:00,9:00:00,1,1\n',
    }));
    assert.equal(stops.length, 1);
    assert.deepEqual(stops[0].coord, [18, 53.1]);
    assert.deepEqual([stops[0].weekday.length, stops[0].saturday.length], [1, 1]);
    assert.equal(lineOf[stops[0].weekday[0]], '5');
    assert.deepEqual(csvCells('1,"a, ""b""",,2'), ['1', 'a, "b"', '', '2']);
});

test('a file of a few past days still gives an ordinary weekday', async () => {
    const day = new Date(Date.now() - 4 * 86_400_000);
    while ([0, 6].includes(day.getUTCDay())) day.setUTCDate(day.getUTCDate() - 1);
    const date = day.toISOString().slice(0, 10).replaceAll('-', '');
    const { stops } = await readTimetable(zipOf({
        'routes.txt': 'route_id,route_short_name\nr,5\n',
        'trips.txt': 'route_id,service_id,trip_id\nr,work,a\n',
        'calendar.txt': `service_id,monday,tuesday,wednesday,thursday,friday,saturday,sunday,start_date,end_date\nwork,1,1,1,1,1,0,0,${date},${date}\n`,
        'stops.txt': 'stop_id,stop_name,stop_lat,stop_lon\n1,Rondo,53.1,18\n',
        'stop_times.txt': 'trip_id,arrival_time,departure_time,stop_id,stop_sequence\na,08:00:00,08:00:00,1,1\n',
    }));
    assert.deepEqual([stops.length, stops[0].saturday.length], [1, 0]);
});

test('a page gives the address of its timetable, not of the other files', () => {
    const page = 'https://carrier.pl/data';
    const html = '<a href="/a.zip">Komunikaty</a><a href="/files/b.zip"><i></i>Rozkład w formacie GTFS</a><a href="/c.zip">Inne</a>';
    assert.equal(timetableLink(html, page), 'https://carrier.pl/files/b.zip');
    assert.throws(() => timetableLink('<a href="/a.zip">Komunikaty</a>', page));
});

test('files of buses and trams are joined without mixing their trips', () => {
    const file = (line) => ({ stops: [{ coord: [18, 53], weekday: [0], saturday: [] }], lineOf: [line], hours: 12 });
    const { stops, lineOf } = mergeTimetables([file('A'), file('T')]);
    assert.deepEqual(stops.map(({ weekday }) => lineOf[weekday[0]]), ['A', 'T']);
});

test('noise respects courtyards and the loudest side counts', () => {
    const ring = (from, to) => [[from, from], [to, from], [to, to], [from, to], [from, from]];
    const layer = [{ properties: { ISOV1: 65 }, geometry: { type: 'Polygon', coordinates: [ring(0, 100), ring(40, 60)] } }];
    const noiseAt = drawNoise(layer, point => point, [0, 0, 200, 200]);
    assert.deepEqual([noiseAt([20, 20]), noiseAt([50, 50]), noiseAt([150, 150]), noiseAt([-5, 0])], [65, 0, 0, 0]);
    assert.equal(loudestSide({ ring: ring(98, 130), point: [114, 114] }, noiseAt), 65);
});

test('the state noise map is read in metres, and an unfinished one gives nothing', async (t) => {
    const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'noise-'));
    t.after(() => fs.rm(directory, { recursive: true }));
    // A square of 200 metres around 19° E, 52° N in the Polish grid.
    const [x, y] = [500_000, 459_309];
    const square = (level) => ({ properties: { db_low: level }, geometry: { type: 'MultiPolygon', coordinates: [[[[x - 100, y - 100, 0], [x + 100, y - 100, 0], [x + 100, y + 100, 0], [x - 100, y + 100, 0], [x - 100, y - 100, 0]]]] } });
    let levels = [55, 60, 65, 70];
    t.mock.method(globalThis, 'fetch', async (url) => Response.json({ features: String(url).includes('AggRoad') ? levels.filter(level => new URL(url).searchParams.get('cql_filter').endsWith(`db_low=${level}`)).map(square) : [] }));
    const plane = createPlane([19, 52]);
    const noiseAt = await loadNoise(directory, 'Kraków', plane, [-500, -500, 500, 500]);
    assert.deepEqual([noiseAt([0, 0]), noiseAt([90, 0]), noiseAt([150, 0])], [70, 70, 0]);
    levels = [60, 65, 70];
    assert.equal(await loadNoise(directory, 'Wrocław', plane, [-500, -500, 500, 500]), null);
    levels = [];
    assert.equal(await loadNoise(directory, 'Kalisz', plane, [-500, -500, 500, 500]), null);
    assert.deepEqual([isOnNoiseMap('Rzeszów', 'Matysówka'), isOnNoiseMap('Rzeszów', 'Zalesie')], [false, true]);
});

test('few flats give a marked price, few houses a price without a score, nothing gives no score', () => {
    const none = { rent: null, sale: null, flats: [], houses: [] };
    const [usual, few, houses, manyHouses, empty] = priceScores([
        { ...none, sale: 8000 }, { ...none, flats: [6000, 6000, 6000, 6000, 6000] }, { ...none, houses: Array(6).fill(500_000) },
        { ...none, houses: Array(10).fill(500_000) }, none,
    ]);
    assert.equal(usual.score, 5);
    assert.deepEqual(few, { score: 10, facts: { sale: 6000, saleTypical: 8000, saleCount: 5 } });
    assert.equal(houses.score, null);
    assert.equal(houses.facts.houseCount, 6);
    assert.equal(manyHouses.score, 5);
    assert.deepEqual(empty, { score: null, facts: {} });
});

test('an unknown part leaves the score empty, and places compare only known scores', () => {
    const all = { stop: 1, school: 1, kindergarten: 1, playground: 1, green: 0.5 };
    const price = { score: null, facts: {} };
    const [first, second] = toDetails([{ ...all, frequency: 1, lines: 1, weekday: 12.34, saturday: 5 }, { ...all, green: 0.8 }], [price, price]);
    assert.deepEqual(first.transport, { score: 10, place: null, of: null, facts: { stop: 100, weekday: 12.3, saturday: 5 } });
    assert.deepEqual(second.transport, { score: null, place: null, of: null, facts: { stop: 100 } });
    assert.deepEqual([first.green.place, second.green.place, second.green.of], [2, 1, 2]);
    assert.deepEqual(second.quiet, { score: null, place: null, of: null, facts: {} });
    const [measured] = toDetails([{ calm: 0.5, quiet: 0.4, loud: 0.1, noiseYear: 2017 }], [price]);
    assert.deepEqual(measured.quiet, { score: 5, place: null, of: null, facts: { quiet: 40, loud: 10, year: 2017 } });
});

test('house prices come from market contracts with one home', () => {
    const row = (id, kind, price, extra = '') => `<ms:budynki gml:id="x"><gml:lowerCorner>586280.0 434918.0</gml:lowerCorner><ms:TRAN_LOKALNY_ID_IIP>${id}</ms:TRAN_LOKALNY_ID_IIP><ms:TRAN_RODZAJ_TRANS>${extra || 'wolnyRynek'}</ms:TRAN_RODZAJ_TRANS><ms:TRAN_CENA_BRUTTO>${price}</ms:TRAN_CENA_BRUTTO><ms:NIER_UDZIAL>1/1</ms:NIER_UDZIAL><ms:NIER_CENA_BRUTTO></ms:NIER_CENA_BRUTTO><ms:BUD_RODZAJ>${kind}</ms:BUD_RODZAJ></ms:budynki>`;
    const sales = houseSales([row(1, 'mieszkalny', 700000), row(1, 'pozostaleNiemieszkalne', 700000), row(2, 'mieszkalny', 900000), row(2, 'mieszkalny', 900000), row(3, 'mieszkalny', 5), row(4, 'mieszkalny', 600000, 'sprzedazPrzetargowa')].join(''));
    assert.deepEqual(sales.map(({ price }) => price), [700000]);
    assert.ok(Math.abs(sales[0].coord[1] - 53.1) < 0.2 && Math.abs(sales[0].coord[0] - 18) < 0.3, String(sales[0].coord));
});
