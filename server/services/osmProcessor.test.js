import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildOsmMetrics, matchedMetricCodes } from './osm/osmMetrics.js';
import { buildingFootprint, normalizeBoundary, wayCenter } from './osm/geometry.js';
import { createDistrictIndex } from './osm/districtIndex.js';
import { addPoi, createDistrictTotals } from './osm/districtTotals.js';

const openRing = [[21, 52], [22, 52], [22, 53], [21, 53]];
const polygon = coordinates => ({ type: 'Polygon', coordinates });

test('one unclosed or non-area boundary neither aborts parsing nor hides other districts', () => {
    const logs = [];
    const index = createDistrictIndex([
        { district_id: 'line', name: 'Line', geojson: { type: 'LineString', coordinates: openRing } },
        { district_id: 'open', name: 'Open', geojson: { type: 'Feature', properties: {}, geometry: polygon([openRing]) } },
        { district_id: 'closed', name: 'Closed', geojson: polygon([[[23, 52], [24, 52], [24, 53], [23, 53], [23, 52]]]) },
    ], (message, status) => logs.push([message, status]));
    assert.equal(index.find([21.5, 52.5]).id, 'open');
    assert.equal(index.find([23.5, 52.5]).id, 'closed');
    assert.equal(index.find([52.5, 21.5]), undefined);
    assert.deepEqual(index.districts.map(district => district.id), ['open', 'closed']);
    assert.equal(logs.length, 2);
    assert.ok(logs.every(([, status]) => status === 'WARNING'));
});

test('boundaries stored as JSON text are supported and holes stay outside the district', () => {
    const hole = [[21.4, 52.4], [21.6, 52.4], [21.6, 52.6], [21.4, 52.6], [21.4, 52.4]];
    const index = createDistrictIndex([{ district_id: 'd', name: 'D', geojson: JSON.stringify(polygon([openRing, hole])) }], () => {});
    assert.equal(index.find([21.5, 52.5]), undefined);
    assert.equal(index.find([21.1, 52.1]).id, 'd');
    assert.equal(normalizeBoundary('{broken'), null);
    assert.equal(normalizeBoundary(polygon([[[21, 52], [22, 52]], hole])), null);
});

test('ways use only the nodes present in the extract', () => {
    const nodes = new Map([[1, [21, 52]], [2, [22, 52]], [3, [22, 53]]]);
    assert.deepEqual(wayCenter([1, 2, 99], nodes), [21.5, 52]);
    assert.equal(wayCenter([98, 99], nodes), null);
    assert.equal(buildingFootprint([1, 2, 99], nodes), null);
    assert.ok(buildingFootprint([1, 2, 3], nodes).area > 0);
});

test('tag rules support lists, wildcards and AND, and POIs are stored as lat, lon', () => {
    const metrics = buildOsmMetrics([
        { field_code: 'schools_count', osm_key: 'amenity', osm_value: 'school, kindergarten' },
        { field_code: 'parking_count', parser_config: '{"osm":{"operator":"AND","filters":[{"key":"amenity","value":"parking"},{"key":"access","value":"*"}]}}' },
        { field_code: 'no_rule', parser_config: '{' },
    ]);
    assert.deepEqual(metrics.map(metric => metric.db), ['schools_count', 'parking_count']);
    assert.deepEqual(matchedMetricCodes(metrics, { tags: { amenity: 'kindergarten' } }), ['schools_count']);
    assert.deepEqual(matchedMetricCodes(metrics, { tags: { amenity: 'parking' } }), []);
    assert.deepEqual(matchedMetricCodes(metrics, { tags: { amenity: 'parking', access: 'private' } }), ['parking_count']);
    const totals = createDistrictTotals([{ id: 'd', name: 'D', areaSqm: 10.4 }], metrics);
    addPoi(totals.d, { coord: [21.0000049, 52.1234567], matchedMetrics: ['schools_count'] });
    assert.equal(totals.d.schools_count, 1);
    assert.deepEqual(totals.d.poi_data, [[52.12346, 21, 'schools', 'parser']]);
});
