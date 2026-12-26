import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { fullSchema } from './lib/full-schema.mjs';

const DISTRICT = '33333333-3333-4333-8333-333333333333';
let db;
const one = async (sql, args) => Object.values((await db.query(sql, args)).rows[0] ?? {})[0];
before(async () => {
  db = await fullSchema();
  await db.exec(`insert into countries(name) values ('Polska') on conflict do nothing;
    insert into cities(name, country_id) select v.name, c.id from countries c, (values ('Toruń'), ('Pusty')) v(name) where c.name = 'Polska';
    insert into districts(id, name, city_id) select '${DISTRICT}', 'Mokre', id from cities where name = 'Toruń';
    insert into district_filter_data(district_id, registered_population) values ('${DISTRICT}', 1000);
    insert into district_geo_data(district_id, geojson) values ('${DISTRICT}', '{"type":"Feature","properties":{},"geometry":{"type":"Polygon","coordinates":[[[19,52],[19.1,52],[19.1,52.1],[19,52]]]}}');`);
});
after(() => db?.close());

test('only the switched-on robot gets a city, once a night, and never one without boundaries', async () => {
  assert.equal(await one('select next_city_to_score()'), null);
  await db.exec('update autopilot_settings set enabled = true');
  assert.equal((await one('select next_city_to_score()')).name, 'Toruń');
  assert.equal(await one('select next_city_to_score()'), null);
  await db.exec("update cities set scores_tried_at = now() - interval '1 day'");
  assert.equal((await one('select next_city_to_score()')).name, 'Toruń');
});
test('scores are saved only for districts of the city, then the city rests for two months', async () => {
  const city = await one("select id from cities where name = 'Toruń'"), other = await one("select id from cities where name = 'Pusty'");
  const rows = JSON.stringify([{ id: DISTRICT, details: { transport: { score: 8.7 } } }]);
  await assert.rejects(one('select save_city_scores($1, $2)', [other, rows]), /do not match/);
  assert.equal(await one('select save_city_scores($1, $2)', [city, rows]), 1);
  assert.equal(await one('select transport_rating::float from district_filter_data'), 8.7);
  await db.exec("update cities set scores_tried_at = null");
  assert.equal(await one('select next_city_to_score()'), null);
  await db.exec("update cities set scores_at = now() - interval '61 days'");
  assert.equal((await one('select next_city_to_score()')).name, 'Toruń');
});
test('visitors can neither ask for a city nor write scores', async () => {
  for (const role of ['anon', 'authenticated']) {
    assert.equal(await one(`select has_function_privilege('${role}', 'public.next_city_to_score()', 'execute')`), false);
    assert.equal(await one(`select has_function_privilege('${role}', 'public.save_city_scores(uuid,jsonb)', 'execute')`), false);
  }
});
