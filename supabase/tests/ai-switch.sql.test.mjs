import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';

const db = new PGlite();
const admin = '11111111-1111-4111-8111-111111111111';
const districts = [1, 2].map(n => `33333333-3333-4333-8333-33333333333${n}`);
const migration = name => readFile(new URL(`../migrations/${name}`, import.meta.url), 'utf8');
const one = async (sql, args) => (await db.query(sql, args)).rows[0];
before(async () => {
  const population = await migration('20261016134705_reconcile_city_population.sql');
  const columns = [...new Set([...population.slice(0, population.indexOf('-- Preserve')).matchAll(/NEW\.([a-z_]+)/gi)].map(m => m[1].toLowerCase()))];
  await db.exec(`create role anon; create role authenticated; create role service_role bypassrls;
    create schema auth; create table auth.users(id uuid primary key, email text);
    insert into auth.users values ('${admin}', 'admin@example.com');
    create table ai_system_logs(log_type text, system_action text, user_id uuid references auth.users(id) on delete cascade, user_email text, created_at timestamptz default now());
    insert into ai_system_logs(log_type, system_action, user_id) values ('system', 'disabled_ai', '${admin}');
    create table cities(id uuid primary key); create table districts(id uuid primary key, city_id uuid references cities(id));
    create table district_filter_data(district_id uuid primary key references districts(id), city_population numeric, residential_area_sqm numeric,
      district_area_sqm numeric, population_density numeric,
      ${columns.map(c => `${c} ${c.startsWith('has_') ? 'boolean' : c === 'population' ? 'integer' : 'numeric'}`).join(',')});
    insert into cities values ('${admin}'); insert into districts values ${districts.map(id => `('${id}','${admin}')`).join(',')};`);
  await db.exec(population);
  await db.query('insert into district_filter_data(district_id,city_population,residential_area_sqm,district_area_sqm,population_density) values($1,10000,100,2000000,5)', [districts[0]]);
  const sql = await migration('20261224050000_ai_switch_and_density.sql');
  await db.exec(sql); await db.exec(sql);
});
after(() => db.close());

test('the AI switch survives a cleaned log and the removal of its author', async () => {
  assert.equal((await one('select enabled from ai_settings')).enabled, false, 'the current state is carried over');
  await db.query('select set_ai_enabled($1, true)', [admin]);
  await db.query('select set_ai_enabled($1, false)', [admin]);
  assert.equal((await one("select count(*)::int n from ai_system_logs where user_email='admin@example.com'")).n, 2);
  await db.exec('delete from auth.users; truncate ai_system_logs');
  assert.deepEqual(await one('select enabled, updated_by from ai_settings'), { enabled: false, updated_by: null });
  await db.exec('set role authenticated');
  await assert.rejects(db.query('select set_ai_enabled($1, true)', [admin]), /permission denied/);
  await assert.rejects(db.query('select * from ai_settings'), /permission denied/);
  await db.exec('reset role');
});
test('density follows population and area, also when a neighbour changes', async () => {
  const density = async () => Number((await one('select population_density d from district_filter_data where district_id=$1', [districts[0]])).d);
  assert.equal(await density(), 5000, 'existing rows are corrected');
  await db.query('insert into district_filter_data(district_id,residential_area_sqm) values($1,100)', [districts[1]]);
  assert.equal(await density(), 2500);
  await db.query('update district_filter_data set district_area_sqm=1000000, population_density=7 where district_id=$1', [districts[0]]);
  assert.equal(await density(), 5000);
});
