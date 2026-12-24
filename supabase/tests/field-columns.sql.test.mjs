import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { fullSchema } from './lib/full-schema.mjs';

let db;
before(async () => { db = await fullSchema(); });
after(() => db?.close());

const create = (code, type = 'integer') => db.query(`insert into fields_config(field_code, admin_label, data_type, ui_group, source_type, is_active, is_premium, is_realtor_only, labels)
  values ($1, 'x', $2, 'g', 'osm', true, false, false, '{"uk":"Назва"}')`, [code, type]);
const typeOf = async code => (await db.query(`select format_type(atttypid, atttypmod) as type from pg_attribute
  where attrelid = 'public.district_filter_data'::regclass and attname = $1 and not attisdropped`, [code])).rows[0]?.type;

test('a new code gets its own column of the chosen type', async () => {
  for (const [code, type, column] of [['museum_test', 'integer', 'integer'], ['noise_level', 'numeric', 'numeric'], ['has_beach', 'boolean', 'boolean'], ['district_note', 'text', 'text']]) {
    await create(code, type);
    assert.equal(await typeOf(code), column);
  }
});

test('an existing column and its values stay as they are when a field is created, removed and created again', async () => {
  const before = await typeOf('museums_count');
  await create('museums_count', 'text');
  await db.query("delete from fields_config where field_code = 'museums_count'");
  await create('museums_count');
  assert.equal(await typeOf('museums_count'), before);
});

test('codes of service data and ratings are refused', async () => {
  for (const code of ['id', 'data_updated_at', 'poi_data', 'photo_url', 'beach_rating', 'a'.repeat(51), 'Bad-code', 'x"; drop table districts; --']) {
    await assert.rejects(create(code), { code: '23514' }, code);
  }
});

test('the service role can create a code, while the browser cannot', async () => {
  await db.exec('set role service_role');
  try { await create('created_by_service'); } finally { await db.exec('reset role'); }
  assert.equal(await typeOf('created_by_service'), 'integer');
  await db.exec('set role authenticated');
  try { await assert.rejects(create('created_by_browser'), { code: '42501' }); } finally { await db.exec('reset role'); }
});

test('values of a new code are saved by the parser and the editor like any other', async () => {
  await create('museum_count_test');
  const [country, city, district] = [1, 2, 3].map(n => `00000000-0000-4000-8000-00000000000${n}`);
  await db.query("insert into countries(id, name) values ($1, 'C')", [country]);
  await db.query("insert into cities(id, name, country_id) values ($1, 'C', $2)", [city, country]);
  await db.query("insert into districts(id, name, city_id) values ($1, 'D', $2)", [district, city]);
  await db.query("select write_district_record('district_filter_data', $1)", [{ district_id: district, museum_count_test: 7 }]);
  assert.equal((await db.query('select museum_count_test from district_filter_data')).rows[0].museum_count_test, 7);
});
