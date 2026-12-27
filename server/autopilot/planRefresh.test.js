import { test } from 'node:test';
import assert from 'node:assert/strict';
import { planRefresh } from './planRefresh.js';

const figures = { average_sale_price_sqm: 10000, average_rent_price: 3000, average_salary: 9000, city_population: 5000, schools_count: 4, parks_count: 6 };
const district = (id, own = {}, robot = {}) => ({ id, name: id, poi_data: [], figures: { ...figures, ...own }, robot: { ...figures, ...robot } });
const row = (own = {}) => ({ ...figures, ...own });
const changesOf = (plan, id) => plan.rows.find(item => item.id === id)?.changes;

test('only changed figures of the robot are written, an empty answer keeps the old value', () => {
    const plan = planRefresh([district('a'), district('b', { average_rent_price: 3500 })],
        [row({ average_sale_price_sqm: 10500, average_rent_price: null, schools_count: 5 }), row({ average_rent_price: 3100, average_salary: 9400 })]);
    assert.deepEqual(changesOf(plan, 'a'), { average_sale_price_sqm: { from: 10000, to: 10500 }, schools_count: { from: 4, to: 5 } });
    assert.deepEqual(changesOf(plan, 'b'), { average_salary: { from: 9000, to: 9400 } });
    assert.deepEqual(plan.kept, [{ district: 'b', field: 'average_rent_price' }]);
    assert.equal(plan.isComplete, true);
});

test('a figure a person removed stays empty, a district the robot does not know is not touched', () => {
    const plan = planRefresh([district('a', { average_rent_price: null }), { ...district('b'), robot: null }], [row({ average_rent_price: 3100 }), row({ schools_count: 9, city_population: 5100 })]);
    assert.deepEqual(plan.rows, []);
});

test('residents of the city change everywhere or, after a correction in one district, nowhere', () => {
    const now = [row({ city_population: 5100 }), row({ city_population: 5100 })];
    assert.deepEqual(changesOf(planRefresh([district('a'), district('b')], now), 'b'), { city_population: { from: 5000, to: 5100 } });
    assert.deepEqual(planRefresh([district('a'), district('b', { city_population: 7000 })], now).rows, []);
});

test('a jump of a price is only reported, but an unusual stored price may return to normal', () => {
    const districts = [district('a'), district('b'), district('c', { average_rent_price: 9000 }, { average_rent_price: 9000 })];
    const plan = planRefresh(districts, [row({ average_sale_price_sqm: 16000 }), row({ average_rent_price: 6500 }), row({ average_rent_price: 3200 })]);
    assert.deepEqual(plan.problems.map(({ code, district: name, hide }) => [code, name, hide]), [['refresh_price', 'a', false], ['refresh_rent', 'b', false]]);
    assert.deepEqual(plan.rows, [{ id: 'c', changes: { average_rent_price: { from: 9000, to: 3200 } } }]);
});

test('a broken map leaves the places alone and a silent source asks for another try', () => {
    const broken = planRefresh([district('a')], [row({ schools_count: 1, parks_count: 1, poi_data: [] })]);
    assert.deepEqual([broken.rows, broken.problems[0].code, broken.isComplete], [[], 'refresh_places', false]);
    assert.equal(planRefresh([district('a')], [row({ average_sale_price_sqm: undefined })]).isComplete, false);
    assert.equal(planRefresh([district('a', { average_sale_price_sqm: null }, { average_sale_price_sqm: null })], [row({ average_sale_price_sqm: null })]).isComplete, true);
});

test('markers a person added, and those of a corrected count, stay on the map', () => {
    const before = { ...district('a', { schools_count: 7 }), poi_data: [[1, 1, 'schools', 'parser'], [2, 2, 'parks', 'parser'], [3, 3, 'parks', 'manual']] };
    const { rows } = planRefresh([before], [row({ schools_count: 5, parks_count: 7, poi_data: [[9, 9, 'schools', 'parser'], [8, 8, 'parks', 'parser']] })]);
    assert.deepEqual(rows[0].poi_data, [[8, 8, 'parks', 'parser'], [1, 1, 'schools', 'parser'], [3, 3, 'parks', 'manual']]);
    assert.deepEqual(rows[0].changes, { parks_count: { from: 6, to: 7 } });
});
