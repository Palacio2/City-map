import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fullSchema } from './lib/full-schema.mjs';

const migration = await readFile(new URL('../migrations/20261224210000_parser_rules_and_official_area.sql', import.meta.url), 'utf8');
const field = (code, source, type, config) => db.query(`insert into fields_config(field_code, admin_label, data_type, ui_group, source_type, parser_config, is_active, is_premium, is_realtor_only, labels)
  values ($1, 'x', $2, 'g', $3, $4, true, false, false, '{"uk":"Назва"}')
  on conflict (field_code) do update set source_type = excluded.source_type, data_type = excluded.data_type, parser_config = excluded.parser_config, is_active = true`,
[code, type, source, JSON.stringify(config)]);
const read = async code => (await db.query('select source_type, data_type, parser_config, is_active from fields_config where field_code = $1', [code])).rows[0];
const osm = value => ({ source: 'osm_pbf', osm: { operator: 'OR', filters: [{ key: 'amenity', value }] } });

let db;
before(async () => {
  db = await fullSchema();
  await field('libraries_count', 'osm_pbf', 'integer', osm('library'));
  await field('swimming_pools_count', 'osm_pbf', 'integer', osm('pool'));
  await field('district_area_sqm', 'osm', 'number', {});
  await field('population_density', 'manual', 'numeric', {});
  await field('utilities_cost_per_sqm', 'manual', 'numeric', {});
  await db.exec(migration);
  await db.exec(migration);
});
after(() => db?.close());

test('sources and types get the names that the admin form offers, and other rules stay', async () => {
  const library = await read('libraries_count');
  assert.equal(library.source_type, 'osm');
  assert.deepEqual(library.parser_config, { osm: osm('library').osm });
  assert.equal((await read('district_area_sqm')).data_type, 'numeric');
  assert.equal((await read('population_density')).source_type, 'calculated');
  assert.equal((await read('swimming_pools_count')).parser_config.osm.merge_m, 150);
  assert.equal((await read('utilities_cost_per_sqm')).is_active, false);
});

test('the official area wins over the map outline and sets the density, also after a new parser run', async () => {
  const district = '33333333-3333-4333-8333-333333333331';
  await db.exec('set session_replication_role = replica');
  await db.query("insert into district_filter_data(district_id) values ($1)", [district]);
  await db.exec('set session_replication_role = origin');
  const area = async () => (await db.query('select district_area_sqm::float area, population_density::float density from district_filter_data where district_id = $1', [district])).rows[0];
  await db.query('update district_filter_data set registered_population = 18900, district_area_sqm = 18580000, official_area_sqm = 4110000 where district_id = $1', [district]);
  assert.deepEqual(await area(), { area: 4110000, density: 4599 });
  await db.query('update district_filter_data set district_area_sqm = 18580000 where district_id = $1', [district]);
  assert.deepEqual(await area(), { area: 4110000, density: 4599 });
  await db.query('update district_filter_data set official_area_sqm = null, district_area_sqm = 18900000 where district_id = $1', [district]);
  assert.deepEqual(await area(), { area: 18900000, density: 1000 });
});
