import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';

const db = new PGlite();
const [admin, city, hiddenCity, open, hidden, foreign] = [1, 2, 3, 4, 5, 6].map(n => `${n}`.repeat(8) + '-1111-4111-8111-111111111111');
const migration = name => readFile(new URL(`../migrations/${name}.sql`, import.meta.url), 'utf8');

before(async () => {
  await db.exec(`create role anon; create role authenticated; create role service_role bypassrls;
    create schema auth; grant usage on schema auth to anon, authenticated;
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.uid',true),'')::uuid $$;
    create function auth.jwt() returns jsonb language sql stable as $$ select jsonb_build_object('aal', current_setting('test.aal',true)) $$;
    create table admin_profiles(user_id uuid primary key, role text, allowed_tabs text[], assigned_cities uuid[]);
    create table countries(id uuid primary key default gen_random_uuid(), name text unique);
    create table cities(id uuid primary key default gen_random_uuid(), name text, country_id uuid, is_available boolean not null default true);
    create table districts(id uuid primary key default gen_random_uuid(), name text not null, city_id uuid, is_available boolean not null default true, unique(name, city_id));
    create table district_filter_data(district_id uuid primary key, population integer, green_spaces_percent numeric(4,2), safety_rating numeric(3,1), unemployment_rate numeric, has_gas_supply boolean);
    create table district_geo_data(district_id uuid primary key, geojson jsonb, poi_data jsonb);
    create table user_tracked_districts(country text, city text, district text);
    create table audit_logs(admin_id uuid, action text, target_table text, record_id text, new_data jsonb);
    alter table districts enable row level security; alter table admin_profiles enable row level security;
    create policy old_public on districts for select using (true);
    create policy release_visible_districts on districts as restrictive for select to anon, authenticated using (is_available);
    grant select on districts, cities to anon, authenticated;
    insert into admin_profiles values ('${admin}', 'admin', array['manual','manual.save','manual.create.district'], array['${city}'::uuid]);
    insert into cities(id, name, is_available) values ('${city}', 'City', true), ('${hiddenCity}', 'Hidden', false);
    insert into districts values ('${open}', 'Open', '${city}', true), ('${hidden}', 'Draft', '${city}', false), ('${foreign}', 'Foreign', '${hiddenCity}', true);
    insert into district_filter_data(district_id, population) values ('${open}', -5);`);
  await db.exec(await migration('20261017053428_atomic_geography_admin_actions'));
  const sql = await migration('20261224030000_district_data_integrity');
  await db.exec(sql);
  await db.exec(sql);
});
after(() => db.close());

async function as(role, sql, { uid = admin, aal = 'aal2' } = {}) {
  await db.exec(`select set_config('test.uid','${uid}',false), set_config('test.aal','${aal}',false); set role ${role}`);
  try { return (await db.query(sql)).rows; } finally { await db.exec('reset role'); }
}

test('a photo can be added before publication, but only with the second factor and in an assigned city', async () => {
  const allowed = async (id, session) => (await as('authenticated', `select can_upload_district_photo('${id}-1.webp') ok`, session))[0].ok;
  assert.equal(await allowed(open), true);
  assert.equal(await allowed(hidden), true);
  assert.equal(await allowed(foreign), false);
  assert.equal(await allowed(hidden, { aal: 'aal1' }), false);
  assert.equal(await allowed(hidden, { uid: open }), false);
  await assert.rejects(as('anon', `select can_upload_district_photo('${open}-1.webp')`), /permission denied/);
});
test('a small copy of a photo follows the same rules', async () => {
  await db.exec(await migration('20261230200000_small_photo_copies'));
  const allowed = async name => (await as('authenticated', `select can_upload_district_photo('${name}') ok`))[0].ok;
  assert.equal(await allowed(`${open}-1.webp`), true);
  assert.equal(await allowed(`small/${open}-1.webp`), true);
  assert.equal(await allowed(`small/${foreign}-1.webp`), false);
  for (const wrong of [`small/small/${open}-1.webp`, `other/${open}-1.webp`, `small/${open}-1.svg`]) assert.equal(await allowed(wrong), false, wrong);
});
test('impossible numbers are refused, whole percentages are kept', async () => {
  const set = changes => db.exec(`update district_filter_data set ${changes} where district_id='${open}'`);
  for (const changes of ['population=-1', 'green_spaces_percent=100.01', 'safety_rating=10.1', 'unemployment_rate=500']) {
    await assert.rejects(set(changes), /Недопустиме значення/, changes);
  }
  // The old wrong population does not block another field.
  await set('green_spaces_percent=100, safety_rating=10, unemployment_rate=null, has_gas_supply=true');
  await set('population=0');
});
test('boundaries must be a polygon and a district must have a name', async () => {
  const save = geojson => db.query(`insert into district_geo_data(district_id, geojson) values ('${open}', $1)
    on conflict(district_id) do update set geojson=excluded.geojson`, [JSON.stringify(geojson)]);
  const polygon = { type: 'Polygon', coordinates: [[[0, 0], [0, 1], [1, 1], [0, 0]]] };
  for (const wrong of [{ foo: 'bar' }, [], { type: 'Point', coordinates: [0, 0] }, { type: 'Feature', geometry: null }]) {
    await assert.rejects(save(wrong), /полігоном/);
  }
  for (const right of [polygon, { type: 'Feature', geometry: polygon }, JSON.stringify(polygon), null]) await save(right);
  await assert.rejects(db.exec(`update districts set name=' ' where id='${open}'`), /district_name_present/);
});
test('a new district and the districts of a hidden city are not public', async () => {
  await db.query('select admin_geography_action($1,$2,$3)', [admin, 'create_district', { name: 'New', cityId: city }]);
  assert.equal((await db.query("select is_available from districts where name='New'")).rows[0].is_available, false);
  assert.deepEqual((await as('anon', 'select name from districts')).map(row => row.name), ['Open']);
});
