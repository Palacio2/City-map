import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fullSchema } from './lib/full-schema.mjs';

const ring = [[19, 52], [19.1, 52], [19.1, 52.1], [19, 52.1], [19, 52]];
const rows = [300, 100].map((population_estimate, i) => ({ name: `Район ${i}`,
  metrics: { population_estimate, city_population: 1000, district_area_sqm: 1000000, average_rent_price: 2000, schools_count: 3 },
  geo: { geojson: { type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [ring] } }, poi_data: [] } }));
let db, city, districts;
const one = async (sql, args) => Object.values((await db.query(sql, args)).rows[0] ?? {})[0];
const save = (changes, complete = true, problems = []) => one('select save_refreshed_city($1, $2, $3, $4)', [city, JSON.stringify(changes), JSON.stringify(problems), complete]);
const figures = async id => (await db.query('select f.average_rent_price::float rent, f.population, f.city_population::int total, f.population_estimate estimate, r.figures from district_filter_data f join district_robot_figures r using (district_id) where district_id = $1', [id])).rows[0];
const makeOld = () => db.exec("update cities set created_at = now() - interval '4 months', refreshed_at = null, refresh_tried_at = null");
before(async () => {
  db = await fullSchema();
  const migration = await readFile(new URL('../migrations/20261228100000_refresh_cities.sql', import.meta.url), 'utf8');
  await db.exec(migration);
  await db.exec("insert into countries(name) values ('Polska') on conflict do nothing; update autopilot_settings set enabled = true");
  await one('select sync_autopilot_queue($1)', [JSON.stringify([{ terc: '2', name: 'Toruń', population: 1000 }])]);
  city = await one("select save_collected_city('2', 'collected', $1, $2)", [JSON.stringify([{ code: 'few_sale_prices' }]), JSON.stringify(rows)]);
  districts = (await db.query('select id from districts where city_id = $1 order by name', [city])).rows.map(({ id }) => id);
});
after(() => db?.close());

test('a city is due after three months, once a night, and a verified one only when the owner allows it', async () => {
  assert.equal(await one('select next_city_to_refresh()'), null);
  await makeOld();
  assert.equal((await one('select next_city_to_refresh()')).name, 'Toruń');
  assert.equal(await one('select next_city_to_refresh()'), null);
  await makeOld();
  await db.exec("update cities set data_state = 'verified'");
  assert.equal(await one('select next_city_to_refresh()'), null);
  await db.exec('update autopilot_settings set refresh_verified = true');
  assert.equal((await one('select next_city_to_refresh()')).name, 'Toruń');
  await db.exec("update cities set data_state = 'collected'");
});

test('new figures are written, residents are divided again by the stored shares, scores are asked for', async () => {
  await db.exec('update cities set scores_at = now()');
  const total = { city_population: { from: 1000, to: 2000 } };
  // The total of the city is stored with whichever district comes first by id.
  assert.ok(await save([{ id: districts[0], changes: { average_rent_price: { from: 2000, to: 2200 }, ...total }, poi_data: [[1, 2, 'schools', 'parser']] }, { id: districts[1], changes: total }], true, [{ code: 'refresh_rent' }]) > 0);
  const [a, b] = await Promise.all(districts.map(figures));
  assert.deepEqual([a.rent, a.population, a.estimate, b.population, b.total], [2200, 1500, 300, 500, 2000]);
  assert.deepEqual([a.figures.average_rent_price, b.figures.average_rent_price, b.figures.city_population], [2200, 2000, 2000]);
  const { rows: [state] } = await db.query('select scores_at, refreshed_at is not null done, data_state, is_available from cities');
  assert.deepEqual(state, { scores_at: null, done: true, data_state: 'collected', is_available: true });
  assert.deepEqual((await one('select problems from autopilot_cities')).map(({ code }) => code), ['refresh_rent', 'few_sale_prices']);
  assert.equal(await one('select geojson is not null from district_geo_data where district_id = $1', [districts[0]]), true);
  await save([], true);
  assert.deepEqual((await one('select problems from autopilot_cities')).map(({ code }) => code), ['few_sale_prices']);
});

test('a figure corrected while the robot was working stays, and only changing figures are accepted', async () => {
  await db.query('update district_filter_data set average_rent_price = 5000 where district_id = $1', [districts[1]]);
  assert.equal(await save([{ id: districts[1], changes: { average_rent_price: { from: 2000, to: 2100 } } }]), 0);
  assert.equal((await figures(districts[1])).rent, 5000);
  assert.equal((await figures(districts[1])).figures.average_rent_price, 2000);
  await assert.rejects(save([{ id: districts[1], changes: { population_estimate: { from: 100, to: 1 } } }]), /not refreshed/);
  await assert.rejects(save([{ id: '99999999-9999-4999-8999-999999999999', changes: {} }]), /another city/);
});

test('a silent source is asked three nights, then the city rests', async () => {
  await makeOld();
  for (const done of [false, false, true]) {
    await save([], false);
    assert.equal(await one('select refreshed_at is not null from cities'), done);
  }
});

test('visitors cannot reach the refresh', async () => {
  await db.exec('set role authenticated');
  await assert.rejects(db.query('select * from district_robot_figures'), /permission denied/);
  await assert.rejects(db.query('select next_city_to_refresh()'), /permission denied/);
  await db.exec('reset role');
});
