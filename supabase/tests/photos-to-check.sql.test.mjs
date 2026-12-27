import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fullSchema } from './lib/full-schema.mjs';

const read = name => readFile(new URL(`../migrations/${name}.sql`, import.meta.url), 'utf8');
const OWNER = '11111111-1111-4111-8111-111111111111';
const LOCAL = '22222222-2222-4222-8222-222222222222';
const district = n => `33333333-3333-4333-8333-33333333333${n}`;
let db;
const one = async (sql, args) => Object.values((await db.query(sql, args)).rows[0] ?? {})[0];
const cityId = name => one('select id from cities where name = $1', [name]);
const candidate = n => ({ district_id: district(n), path: `${district(n)}-1.jpg`, title: 'a.jpg', author: 'Jan', license: 'CC0', license_url: null, source_url: `https://commons.wikimedia.org/${n}` });
const decide = (actor, ids, approve) => one('select decide_district_photos($1, $2, $3)', [actor, ids, approve]);
before(async () => {
  db = await fullSchema();
  const migration = await read('20261227170000_photos_to_check');
  await db.exec("insert into countries(name) values ('Polska') on conflict do nothing");
  const add = name => db.query("insert into cities(name, country_id) select $1, id from countries where name = 'Polska'", [name]);
  await add('Kraków');
  // The schema already has this migration: put the cities back to the state before it.
  await db.exec('alter table cities drop column photos_checked_at, drop column photos_tried_at');
  await db.exec(migration);
  await add('Konin');
  await db.exec(migration);
  for (const n of [1, 2, 3]) await db.query('insert into districts(id, name, city_id) values ($1, $2, $3)', [district(n), `Район ${n}`, await cityId('Konin')]);
  for (const [id, role] of [[OWNER, 'super_admin'], [LOCAL, 'admin']]) {
    await db.query('insert into auth.users(id, email) values ($1, $2) on conflict do nothing', [id, `${role}@example.test`]);
    await db.query('insert into admin_profiles(user_id, role) values ($1, $2) on conflict (user_id) do update set role = excluded.role', [id, role]);
  }
});
after(() => db?.close());

test('only new cities are searched, once, and only while the robot is on', async () => {
  assert.equal(await one('select next_city_for_photos()'), null);
  await db.exec('update autopilot_settings set enabled = true');
  assert.equal((await one('select next_city_for_photos()')).name, 'Konin');
  assert.equal(await one('select next_city_for_photos()'), null);
  assert.equal(await one('select save_photo_candidates($1, $2)', [await cityId('Konin'), JSON.stringify([1, 2, 3].map(candidate))]), 3);
  await db.exec('update cities set photos_tried_at = null');
  assert.equal(await one('select next_city_for_photos()'), null);
  assert.equal(await one('select count(*)::int from district_photos'), 0);
});

test('an admin of other cities cannot decide', async () => {
  await assert.rejects(decide(LOCAL, [district(1)], true), /Forbidden/);
  await assert.rejects(decide('44444444-4444-4444-8444-444444444444', [district(1)], true), /Forbidden/);
});

test('a confirmed photo goes to the site with its credit, a refused one is not offered again', async () => {
  assert.deepEqual(await decide(OWNER, [district(1)], true), []);
  const { rows: [photo] } = await db.query('select photo_url, author, license, source_url, is_main from district_photos');
  assert.deepEqual(photo, { photo_url: `${district(1)}-1.jpg`, author: 'Jan', license: 'CC0', source_url: 'https://commons.wikimedia.org/1', is_main: true });
  assert.deepEqual(await decide(OWNER, [district(2)], false), [`${district(2)}-1.jpg`]);
  assert.deepEqual(await decide(OWNER, [district(2)], true), []);
  assert.equal(await one('select save_photo_candidates($1, $2)', [await cityId('Konin'), JSON.stringify([candidate(1), candidate(2)])]), 0);
});

test('a photo uploaded by a person meanwhile stays', async () => {
  await db.query("insert into district_photos(district_id, photo_url) values ($1, 'own.webp')", [district(3)]);
  assert.deepEqual(await decide(OWNER, [district(3)], true), [`${district(3)}-1.jpg`]);
  assert.equal(await one('select photo_url from district_photos where district_id = $1', [district(3)]), 'own.webp');
});

test('visitors cannot reach the photos that wait', async () => {
  await db.exec('set role anon');
  await assert.rejects(db.query('select * from district_photo_candidates'), /permission denied/);
  await assert.rejects(db.query('select next_city_for_photos()'), /permission denied/);
  await db.exec('reset role');
});
