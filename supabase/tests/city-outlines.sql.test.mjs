import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fullSchema } from './lib/full-schema.mjs';

const border = size => JSON.stringify({ type: 'Polygon', coordinates: [[[19, 52], [19 + size, 52], [19 + size, 52 + size], [19, 52]]] });
let db;
const one = async (sql, args) => Object.values((await db.query(sql, args)).rows[0] ?? {})[0];
before(async () => {
  db = await fullSchema();
  await db.exec(await readFile(new URL('../migrations/20261226160000_city_outlines.sql', import.meta.url), 'utf8'));
  await db.query("insert into countries(name) values ('Polska') on conflict do nothing");
});
after(() => db?.close());

test('changed or removed borders forget the shape of their own city only', async () => {
  const add = async name => {
    const city = await one("insert into cities(name, country_id, is_available) select $1, id, true from countries where name = 'Polska' returning id", [name]);
    const district = await one('insert into districts(name, city_id, is_available) values ($1, $2, true) returning id', [name, city]);
    await db.query("insert into district_geo_data(district_id, geojson) values ($1, $2)", [district, border(0.1)]);
    return { city, district };
  };
  const [first, second] = [await add('Pierwsze'), await add('Drugie')];
  const draw = () => db.query("insert into city_outlines(city_id, path) values ($1, 'M1'), ($2, 'M2') on conflict (city_id) do update set path = excluded.path", [first.city, second.city]);
  const shapes = async () => (await db.query('select outline from popular_cities_view where city_id in ($1, $2) order by city_name desc', [first.city, second.city])).rows.map(row => row.outline);

  await draw();
  assert.deepEqual(await shapes(), ['M1', 'M2']);
  await db.query("update district_geo_data set poi_data = '[]' where district_id = $1", [first.district]);
  assert.deepEqual(await shapes(), ['M1', 'M2']);
  await db.query('update district_geo_data set geojson = $2 where district_id = $1', [first.district, border(0.2)]);
  assert.deepEqual(await shapes(), [null, 'M2']);
  await draw();
  await db.query('delete from districts where id = $1', [second.district]);
  assert.deepEqual(await shapes(), ['M1', null]);
  await db.query('delete from cities where id = $1', [first.city]);
  assert.equal(await one('select count(*)::int from city_outlines'), 0);
});
