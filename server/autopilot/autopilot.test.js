import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { citiesFromUnits, cityName, loadCities } from './cityQueue.js';
import { findOutlines } from './mapBoundaries.js';
import { chooseLevel, districtName, relationFeature } from './boundaries.js';
import { residentsIn, scaleToCity } from './populationGrid.js';
import { shareCells } from './residents.js';
import { rentLink, slug } from './otodomLinks.js';
import { cityState, findProblems } from './checks.js';
import { findZipEntry, readGeometry } from './cityParts.js';
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';
import * as turf from '@turf/turf';

const unit = (id, name, val) => ({ id, name, values: [{ year: '2025', val }] });

test('the queue holds towns once, largest first, with codes and official districts', () => {
    const cities = citiesFromUnits([
        unit('030210564011', 'Wrocław', 672.6), unit('071412865011', 'M.st.Warszawa od 2002', 1866.7),
        unit('071412865058', 'Mokotów - dzielnica', 228.1), unit('071412865998', 'GMINY-DZIELNICY WARSZAWY NIE USTALONO', 0),
        unit('071427618043', 'Piaseczno', 90), unit('071427618044', 'Piaseczno - miasto', 51.4), unit('071427618045', 'Piaseczno - obszar wiejski', 39),
        unit('011212001011', 'Bochnia do 1998', 28),
    ], 20_000);
    assert.deepEqual(cities.map(city => [city.name, city.population, city.terc]),
        [['Warszawa', 1866700, '1465011'], ['Wrocław', 672600, '0264011'], ['Piaseczno', 51400, '1418044']]);
    assert.deepEqual(cities[0].districts, [{ name: 'Mokotów', population: 228100 }]);
    assert.equal(cities[0].parentId, '071412865000');
    assert.equal(cityName('Wałbrzych od 2013'), 'Wałbrzych');
});

const square = (x, y, size) => turf.polygon([[[x, y], [x + size, y], [x + size, y + size], [x, y + size], [x, y]]]);

test('a level is used only when its districts hold the residents, and a very coarse level gives way to a finer one', () => {
    const areaAsResidents = polygons => polygons.map(polygon => turf.area(polygon));
    const city = square(20, 52, 0.4);
    const grid = (count, level) => Array.from({ length: count ** 2 }, (_, i) => ({ name: `${level}-${i}`, level,
        geojson: square(20 + (i % count) * 0.4 / count, 52 + Math.floor(i / count) * 0.4 / count, 0.4 / count) }));
    assert.equal(chooseLevel({ city, districts: [...grid(2, '9'), ...grid(4, '10')] }, areaAsResidents).level, '10');
    assert.equal(chooseLevel({ city, districts: grid(2, '9') }, areaAsResidents).level, '9');
    const partial = chooseLevel({ city, districts: grid(4, '9').slice(0, 7) }, areaAsResidents);
    assert.equal(partial.level, null);
    assert.ok(partial.coverage > 0.4 && partial.coverage < 0.5);
});

test('OSM relations become closed polygons with holes, broken outlines are refused', () => {
    const way = (role, ...points) => ({ type: 'way', role, geometry: points.map(([lon, lat]) => ({ lon, lat })) });
    const members = [way('outer', [0, 0], [4, 0], [4, 4]), way('outer', [0, 0], [0, 4], [4, 4]), way('inner', [1, 1], [2, 1], [2, 2], [1, 1])];
    const { geometry } = relationFeature({ members });
    assert.equal(geometry.type, 'Polygon');
    assert.equal(geometry.coordinates.length, 2);
    assert.equal(relationFeature({ members: members.slice(0, 1) }), null);
    assert.equal(districtName('Dzielnica IV Prądnik Biały'), 'Prądnik Biały');
});

test('outlines are found in the map of the voivodeship when Overpass is silent', async () => {
    const items = [];
    const add = (id, tags, [x, y, size]) => {
        [[x, y], [x + size, y], [x + size, y + size], [x, y + size]].forEach(([lon, lat], i) => items.push({ type: 'node', id: id * 10 + i, lon, lat }));
        items.push({ type: 'way', id, refs: [0, 1, 2, 3, 0].map(i => id * 10 + i) });
        items.push({ type: 'relation', id, tags: { boundary: 'administrative', ...tags }, members: [{ type: 'way', id, role: 'outer' }, { type: 'node', id: 1, role: 'label' }] });
    };
    add(1, { admin_level: '7', name: 'gmina Piaseczno', 'teryt:terc': '1418043' }, [20, 52, 1]);
    add(2, { admin_level: '8', name: 'Piaseczno' }, [30, 52, 0.2]);
    add(3, { admin_level: '8', name: 'Piaseczno' }, [20.2, 52.2, 0.2]);
    add(4, { admin_level: '9', name: 'Zalesie' }, [20.2, 52.2, 0.1]);
    add(5, { admin_level: '7', name: 'Ełk', 'teryt:terc': '2805011' }, [22, 53, 0.1]);
    const read = async visit => items.forEach(visit);
    const mixed = await findOutlines(read, { terc: '1418044', name: 'Piaseczno' }, relationFeature);
    assert.equal(mixed.city.id, 3);
    assert.deepEqual(mixed.districts.map(({ tags }) => tags.name), ['Zalesie']);
    assert.ok(Math.abs(turf.area(relationFeature(mixed.districts[0])) / turf.area(square(20.2, 52.2, 0.1)) - 1) < 1e-9);
    assert.equal((await findOutlines(read, { terc: '2805011', name: 'Ełk' }, relationFeature)).city.id, 5);
    assert.equal((await findOutlines(read, { terc: '9999011', name: 'Ніде' }, relationFeature)).city, null);
});

test('census cells are divided between districts and scaled to the current population', () => {
    // The cell that contains the point 21.0 E, 52.2 N.
    const cells = new Map([['5072,3290', 1000]]);
    const whole = square(19, 51, 3);
    const total = residentsIn(cells, [whole])[0];
    assert.equal(total, 1000);
    assert.deepEqual(residentsIn(cells, []), []);
    assert.deepEqual(scaleToCity([300, 100], 800), [600, 200]);
    assert.deepEqual(scaleToCity([0, 0], 800), [0, 0]);
});

test('rent links follow the addresses of Otodom in cities and in smaller towns', () => {
    assert.equal(slug('Praga-Południe'), 'praga--poludnie');
    assert.equal(slug('Stare Miasto'), 'stare-miasto');
    assert.equal(rentLink({ name: 'Łódź', powiat: '1061' }, 'Bałuty'), 'https://www.otodom.pl/pl/wyniki/wynajem/mieszkanie/lodzkie/lodz/lodz/lodz/baluty');
    assert.equal(rentLink({ name: 'Piaseczno', powiat: '1418' }), 'https://www.otodom.pl/pl/wyniki/wynajem/mieszkanie/mazowieckie/piaseczynski/piaseczno/piaseczno');
    assert.equal(rentLink({ name: 'Nowe', powiat: '0455' }), null);
    const cities = citiesFromUnits([unit('042815005011', 'Ełk', 58.9), unit('042815005022', 'Ełk', 12), unit('071427618044', 'Piaseczno - miasto', 51.4)], 20_000);
    assert.deepEqual(cities.map(city => city.hasRuralNamesake), [true, false]);
    assert.equal(rentLink({ ...cities[0], powiat: '2805' }), 'https://www.otodom.pl/pl/wyniki/wynajem/mieszkanie/warminsko--mazurskie/elcki/gmina-miejska--elk/elk');
});

const row = (values) => ({ district_name: 'A', district_area_sqm: 2e6, population_estimate: 10_000, average_sale_price_sqm: 10_000, bus_stops_count: 3, ...values });
const check = (rows, coverage = { level: '9', share: 1 }) => findProblems({ city: { salary: 9000, unemployment: 3 }, rows, coverage });

test('wrong looking figures hide the city, missing ones are only listed', () => {
    assert.deepEqual(check([row(), row()]), []);
    assert.equal(cityState([]), 'collected');
    const missing = check([row(), row({ average_sale_price_sqm: undefined }), row({ average_sale_price_sqm: undefined })], { level: null, share: 0.4 });
    assert.deepEqual(missing.map(problem => problem.code), ['no_districts', 'few_sale_prices']);
    assert.equal(cityState(missing), 'collected');
    for (const [code, broken] of [['price_unusual', { average_sale_price_sqm: 30_000 }], ['density_high', { district_area_sqm: 1e5 }],
        ['no_everyday_places', { bus_stops_count: 0 }], ['no_area', { district_area_sqm: 0 }]]) {
        const problems = check([row(), row(), row(broken)]);
        assert.ok(problems.some(problem => problem.code === code), code);
        assert.equal(cityState(problems), 'suspicious');
    }
});

test('in winter the tables of the year before are used, and stored tables are not asked for again', async () => {
    const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'autopilot-test-'));
    const asked = [];
    const tables = { cities: [unit('030210564011', 'Wrocław', 672.6)], salary: [unit('030210564000', 'Powiat m. Wrocław', 9800.4)], unemployment: [] };
    const request = async (table, year) => { asked.push(`${table} ${year}`); return year === 2026 ? [] : tables[table]; };
    try {
        await assert.rejects(loadCities(directory, 2026, 1000, request), /unemployment/);
        tables.unemployment = [unit('030210564000', 'Powiat m. Wrocław', 1.9)];
        asked.length = 0;
        const [city] = await loadCities(directory, 2025, 1000, request);
        assert.deepEqual([city.name, city.salary, city.unemployment], ['Wrocław', 9800, 1.9]);
        assert.deepEqual(asked, ['unemployment 2025']);
    } finally {
        await fs.rm(directory, { recursive: true });
    }
});

test('a silent GUS does not stop the night while the tables of the year before are stored', async () => {
    const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'autopilot-test-'));
    const tables = { cities: [unit('030210564011', 'Wrocław', 672.6)], salary: [unit('030210564000', 'Powiat m. Wrocław', 9800.4)], unemployment: [unit('030210564000', 'Powiat m. Wrocław', 1.9)] };
    const silent = async () => { throw new Error('timeout'); };
    try {
        await assert.rejects(loadCities(directory, 2026, 1000, silent), /cities.*timeout/);
        await loadCities(directory, 2025, 1000, async (table) => tables[table]);
        const [city] = await loadCities(directory, 2026, 1000, silent);
        assert.deepEqual([city.name, city.salary, city.unemployment], ['Wrocław', 9800, 1.9]);
    } finally {
        await fs.rm(directory, { recursive: true });
    }
});

test('one layer is found in a zip directory and its outlines are read from the national projection', () => {
    const name = Buffer.from('PL.0463__OT_ADMS_A.gpkg');
    const entry = Buffer.alloc(46);
    entry.writeUInt32LE(0x02014b50, 0); entry.writeUInt16LE(8, 10); entry.writeUInt32LE(777, 20); entry.writeUInt16LE(name.length, 28); entry.writeUInt32LE(12345, 42);
    const end = Buffer.alloc(22);
    end.writeUInt32LE(0x06054b50, 0); end.writeUInt32LE(5000, 16);
    const tail = Buffer.concat([Buffer.alloc(100), entry, name, end]);
    assert.deepEqual(findZipEntry(tail, 4900, /OT_ADMS_A\.gpkg$/), { method: 8, size: 777, offset: 12345 });
    assert.equal(findZipEntry(tail, 4900, /other/), null);

    const points = [[500000, 500000], [501000, 500000], [501000, 501000], [500000, 500000]];
    const blob = Buffer.alloc(8 + 1 + 4 + 4 + 4 + points.length * 16);
    blob.write('GP', 0); blob[3] = 1; blob[8] = 1; blob.writeUInt32LE(3, 9); blob.writeUInt32LE(1, 13); blob.writeUInt32LE(points.length, 17);
    points.flat().forEach((value, index) => blob.writeDoubleLE(value, 21 + index * 8));
    const geometry = readGeometry(blob);
    assert.equal(geometry.type, 'Polygon');
    assert.ok(Math.abs(geometry.coordinates[0][0][0] - 19) < 0.001 && Math.abs(geometry.coordinates[0][0][1] - 52.4) < 0.2);
});

test('listings are matched to districts by name, on the level of Otodom that fits the city', async () => {
    const bundle = await build({ entryPoints: [fileURLToPath(new URL('../countries/pl/otodomScraper.js', import.meta.url))], bundle: true, write: false, format: 'esm', platform: 'node', external: ['axios'],
        plugins: [{ name: 'fixture', setup(b) {
            b.onResolve({ filter: /utils\/supabase\.js|parserHttp\.js/ }, args => ({ path: args.path, namespace: 'fixture' }));
            b.onLoad({ filter: /.*/, namespace: 'fixture' }, () => ({ contents: 'export const supabase={},parserHttp={};' }));
        } }] });
    const { rentsByDistrict } = await import('data:text/javascript;base64,' + Buffer.from(bundle.outputFiles[0].text).toString('base64'));
    const listing = (rent, district, residential) => ({ rent, locations: [{ locationLevel: 'district', name: district }, ...(residential ? [{ locationLevel: 'residential', name: residential }] : [])] });
    const wroclaw = [...[2000, 2100, 2100, 2100, 2200].map(rent => listing(rent, 'Fabryczna', 'Gądów')), ...[3000, 3100, 3100, 3100, 3200].map(rent => listing(rent, 'Śródmieście', 'Ołbin')), listing(9000, 'Stare Miasto')];
    assert.deepEqual([...rentsByDistrict(wroclaw, ['Gądów-Popowice Południowe', 'Ołbin', 'Gaj'])], [['Gądów-Popowice Południowe', 2100], ['Ołbin', 3100], ['Gaj', null]]);
    const poznan = [2000, 2100, 2100, 2100, 2200].map(rent => listing(rent, 'Nowe Miasto', 'Żegrze'));
    assert.deepEqual([...rentsByDistrict(poznan, ['Rataje'], { Rataje: ['Żegrze', 'Chartowo'] })], [['Rataje', 2100]]);
    const gdansk = [2000, 2100, 2100, 2100, 2200].map(rent => listing(rent, 'Ujeścisko-Łostowice'));
    assert.deepEqual([...rentsByDistrict(gdansk, ['Ujeścisko - Łostowice'])], [['Ujeścisko - Łostowice', 2100]]);
    const warszawa = [2000, 2100, 2100, 2100, 2200].map(rent => listing(rent, 'Mokotów', 'Stegny')).concat([4000, 4100, 4100, 4100, 4200].map(rent => listing(rent, 'Wola')));
    assert.deepEqual([...rentsByDistrict(warszawa, ['Mokotów', 'Wola'])], [['Mokotów', 2100], ['Wola', 4100]]);
});

test('people of a census cell are shared between homes, neighbours beyond the border take theirs', () => {
    const homes = [
        { cell: 'a', weight: 30, district: '0' }, { cell: 'a', weight: 10, district: '1' }, { cell: 'a', weight: 60, district: 'outside' },
        { cell: 'b', weight: 5, district: '1' }, { cell: 'unknown', weight: 7, district: '1' },
    ];
    assert.deepEqual([...shareCells(homes, new Map([['a', 1000], ['b', 50]]))], [['0', 300], ['1', 150], ['outside', 600]]);
});
