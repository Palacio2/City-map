import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as turf from '@turf/turf';
import { areaName, readUnits } from './cadastre.js';
import { divideWithRest, REST_NAME } from './divideCity.js';

test('numbered pieces of the land register get the name of their area, bare numbers get none', () => {
    const names = [['138 Majków', 'Kalisz'], ['CIEPLICE - II', 'Jelenia Góra'], ['Kielce - obr.28', 'Kielce'], ['Olsztyn 81', 'Olsztyn'], ['OBRĘB 23', 'Piotrków Trybunalski'],
        ['WŁOCŁAWEK KM 23', 'Włocławek'], ['1-Charzewice', 'Stalowa Wola'], ['EŁK 3', 'Ełk'], ['JASTRZĘBIE DOLNE', 'Jastrzębie-Zdrój'], ['Tychy', 'Tychy'],
        ['026A Tyniec', 'Kalisz'], ['081 Os.25-Lecia', 'Kalisz'], ['145 Majków Kol.', 'Kalisz'], ['147 Piwonice Kol.Wsch.', 'Kalisz']];
    assert.deepEqual(names.map(([unit, city]) => areaName(unit, city)),
        ['Majków', 'Cieplice', null, null, null, null, 'Charzewice', null, 'Jastrzębie Dolne', null, 'Tyniec', '25-Lecia', 'Majków Kolonia', 'Piwonice Kolonia Wschodnia']);
});

test('a number written in words is not a name', () => {
    for (const name of ['CZWARTY', 'Dwudziesty Drugi', 'Ósmy', 'Trzeci']) assert.equal(areaName(name, 'Zduńska Wola'), null);
    for (const name of ['Trzeciewiec', 'Osiemnastka', 'Drugi Dwór']) assert.ok(areaName(name, 'Zduńska Wola'));
});

test('outlines of the register are read with northing first', () => {
    const xml = '<wfs:member><ms:x><gml:Polygon gml:id="1"><gml:exterior><gml:posList>500000 500000 501000 500000 501000 501000 500000 500000</gml:posList></gml:exterior></gml:Polygon><ms:JPT_NAZWA_>Góry</ms:JPT_NAZWA_></ms:x></wfs:member>';
    const [unit] = readUnits(xml);
    assert.equal(unit.name, 'Góry');
    const [lon, lat] = unit.geojson.geometry.coordinates[0][0][0];
    assert.ok(Math.abs(lon - 19) < 0.001 && Math.abs(lat - 52.4) < 0.2);
});

const strip = (from, to) => turf.polygon([[[from, 52], [to, 52], [to, 52.1], [from, 52.1], [from, 52]]]);
const city = strip(20, 21);
// A thousand residents per tenth of a degree.
const residentsOf = polygons => polygons.map(polygon => Math.round(turf.area(polygon) / turf.area(city) * 10_000));
const parts = (count, width = 0.1) => Array.from({ length: count }, (_, i) => ({ name: `P${i}`, geojson: strip(20 + i * width, 20 + (i + 1) * width) }));

test('an incomplete division keeps the known districts and adds the rest of the city', () => {
    const result = divideWithRest([{ level: 'A', districts: parts(3) }, { level: 'B', districts: parts(7) }], city, residentsOf);
    assert.equal(result.level, 'B');
    assert.equal(result.districts.length, 8);
    assert.equal(result.districts.at(-1).name, REST_NAME);
    assert.equal(residentsOf([result.districts.at(-1).geojson])[0], 3000);
});

test('less than half of the residents, crumbs, or one huge part leave the city whole', () => {
    assert.equal(divideWithRest([{ level: 'A', districts: parts(4) }], city, residentsOf), null);
    assert.equal(divideWithRest([{ level: 'A', districts: parts(10, 0.02) }], city, residentsOf), null);
    assert.equal(divideWithRest([{ level: 'A', districts: [{ name: 'Big', geojson: strip(20.3, 21) }, ...parts(6, 0.05)] }], city, residentsOf), null);
});
