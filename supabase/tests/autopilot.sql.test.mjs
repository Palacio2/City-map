import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fullSchema } from './lib/full-schema.mjs';

const later = await readFile(new URL('../migrations/20261225120000_missing_figures_are_empty.sql', import.meta.url), 'utf8');
const migration = await readFile(new URL('../migrations/20261225100000_autopilot.sql', import.meta.url), 'utf8');
const ADMIN = '11111111-1111-4111-8111-111111111111';
const ring = [[19, 52], [19.1, 52], [19.1, 52.1], [19, 52.1], [19, 52]];
const rows = estimates => estimates.map((population_estimate, i) => ({ name: `Район ${i}`,
  metrics: { population_estimate, city_population: 1000, district_area_sqm: 1000000 },
  geo: { geojson: { type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [ring] } }, poi_data: [] } }));

let db;
const one = async (sql, args) => Object.values((await db.query(sql, args)).rows[0] ?? {})[0];
const save = (terc, state, data = rows([300, 100])) => one('select save_collected_city($1, $2, $3, $4)', [terc, state, JSON.stringify([{ code: 'x' }]), JSON.stringify(data)]);
before(async () => {
  db = await fullSchema();
  await db.exec(migration);
  await db.exec(migration);
  await db.exec(later);
  await db.query("insert into countries(name) values ('Polska') on conflict do nothing");
  await db.query("insert into cities(name, country_id) select 'Kraków', id from countries where name = 'Polska'");
  await db.query('insert into auth.users(id, email) values ($1, $2) on conflict do nothing', [ADMIN, 'a@example.test']);
  await db.query("insert into admin_profiles(user_id, role) values ($1, 'super_admin') on conflict (user_id) do update set role = 'super_admin'", [ADMIN]);
  await one('select sync_autopilot_queue($1)', [JSON.stringify([{ terc: '1', name: 'Kraków', population: 800 }, { terc: '2', name: 'Toruń', population: 190 }, { terc: '3', name: 'Płock', population: 100 }])]);
});
after(() => db?.close());

test('nothing is collected until the switch is on, and cities of the site are passed by', async () => {
  assert.equal(await one('select next_autopilot_city()'), null);
  await one('select set_autopilot_enabled($1, true)', [ADMIN]);
  assert.deepEqual(await one('select next_autopilot_city()'), { terc: '2', name: 'Toruń' });
  assert.deepEqual(await one('select next_autopilot_city()'), { terc: '3', name: 'Płock' });
  assert.equal(await one('select next_autopilot_city()'), null);
});

test('a collected city opens with a mark, a suspicious one stays hidden until an admin checks it', async () => {
  const torun = await save('2', 'collected');
  const plock = await save('3', 'suspicious');
  const city = async id => (await db.query('select is_available, data_state from cities where id = $1', [id])).rows[0];
  assert.deepEqual(await city(torun), { is_available: true, data_state: 'collected' });
  assert.deepEqual(await city(plock), { is_available: false, data_state: 'suspicious' });
  await one('select verify_city($1, $2)', [ADMIN, plock]);
  assert.deepEqual(await city(plock), { is_available: true, data_state: 'verified' });
  const population = (await db.query('select f.population::int p from district_filter_data f join districts d on d.id = f.district_id where d.city_id = $1 order by d.name', [torun])).rows;
  assert.deepEqual(population.map(({ p }) => p), [750, 250]);
  assert.equal(await one('select count(*)::int from district_filter_data where average_salary is not null or average_rent_price is not null'), 0);
});

test('a city that is on the site is never overwritten and only a person verifies', async () => {
  await assert.rejects(save('1', 'collected'), /already exists/);
  await assert.rejects(save('2', 'collected'), /already exists/);
  await assert.rejects(save('3', 'verified'), /Only a person/);
  await assert.rejects(one('select verify_city($1, (select id from cities limit 1))', ['22222222-2222-4222-8222-222222222222']), /Admin required/);
});

test('visitors cannot reach the queue', async () => {
  await db.exec('set role anon');
  await assert.rejects(db.query('select * from autopilot_cities'), /permission denied/);
  await assert.rejects(db.query('select next_autopilot_city()'), /permission denied/);
  await db.exec('reset role');
});
