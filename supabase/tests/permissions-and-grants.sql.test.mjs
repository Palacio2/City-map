import { test, before, beforeEach, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';

const db = new PGlite();
const user = '11111111-1111-4111-8111-111111111111';
const other = '22222222-2222-4222-8222-222222222222';
const district = '33333333-3333-4333-8333-333333333333';
const city = '44444444-4444-4444-8444-444444444444';

before(async () => {
  // The live grants and policies this migration replaces, reduced to the tables it touches.
  await db.exec(`create role anon; create role authenticated; create role service_role bypassrls;
    create schema auth; grant usage on schema auth to anon, authenticated;
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.uid',true),'')::uuid $$;
    create table auth.users(id uuid primary key);
    create table admin_profiles(user_id uuid primary key references auth.users on delete cascade, role text, allowed_tabs text[], assigned_cities uuid[]);
    create table countries(id uuid primary key, name text unique);
    create table cities(id uuid primary key, name text, country_id uuid);
    create table districts(id uuid primary key, name text, city_id uuid, is_available boolean default true);
    create table district_photos(id uuid); create table parser_jobs(id uuid);
    create table district_filter_data(id uuid); create table district_geo_data(id uuid);
    create table audit_logs(id uuid, created_at timestamptz default now());
    create table user_stats(user_id uuid primary key references auth.users on delete cascade);
    create table translations(translation_key text primary key, uk text);
    create table user_subscriptions(id uuid default gen_random_uuid(), user_id uuid, created_at timestamptz default now());
    create table favorite_districts(id uuid default gen_random_uuid(), user_id uuid, district_id uuid, unique(user_id, district_id));
    create table user_tracked_districts(id uuid default gen_random_uuid(), user_id uuid default auth.uid(), district_id uuid,
      constraint user_tracked_districts_user_id_fkey foreign key (user_id) references auth.users);
    create table contacts_messages(id uuid default gen_random_uuid(), user_id uuid constraint contacts_messages_user_id_fkey references auth.users);
    create table global_notifications(id uuid default gen_random_uuid(), created_by uuid constraint global_notifications_created_by_fkey references auth.users);
    create table district_comments(id uuid default gen_random_uuid(), district_id uuid, user_id uuid, content text, rating int,
      is_hidden boolean default false, created_at timestamptz default now());
    create view popular_cities_view as select id city_id, name city_name from cities;
    create function is_super_admin() returns boolean language sql security definer as $$ select false $$;
    grant all on all tables in schema public to anon, authenticated, service_role;
    alter default privileges in schema public grant all on tables to anon, authenticated;
    alter table translations enable row level security; alter table user_subscriptions enable row level security;
    alter table favorite_districts enable row level security; alter table user_tracked_districts enable row level security;
    alter table district_comments enable row level security;
    create policy "Allow public read access" on translations for select using (true);
    create policy "Only super_admin can update" on translations for update using (is_super_admin());
    create policy "Admins can view all subscriptions" on user_subscriptions for select to authenticated using (true);
    create policy "Allow authenticated insert comments" on district_comments for insert to authenticated with check (auth.uid() = user_id);
    create policy "Allow public read of visible comments" on district_comments for select using (is_hidden = false);
    create policy "Users can manage own favorites" on favorite_districts for all using (auth.uid() = user_id);
    insert into auth.users values ('${user}'), ('${other}');
    insert into admin_profiles values ('${user}', 'admin', array['users.delete','manual','manual.create','manual.edit','manual.save','dashboard.analytics'], array['${city}'::uuid]);
    insert into districts values ('${district}', 'District', '${city}');`);
  const sql = await readFile(new URL('../migrations/20261222130000_tighten_permissions_and_grants.sql', import.meta.url), 'utf8');
  await db.exec(sql);
  await db.exec(sql);
});
after(() => db.close());
beforeEach(() => db.exec('truncate user_subscriptions, favorite_districts, user_tracked_districts, district_comments, contacts_messages, global_notifications'));

const savedTabs = async () => (await db.query('select allowed_tabs from admin_profiles')).rows[0].allowed_tabs;
/** Runs one statement as a browser visitor. */
async function as(role, sql, uid = user) {
  await db.exec(`select set_config('test.uid','${role === 'anon' ? '' : uid}',false); set role ${role}`);
  try { return await db.query(sql); } finally { await db.exec('reset role'); }
}

test('old permission ids and actions without their tab are removed and cannot come back', async () => {
  assert.deepEqual(await savedTabs(), ['manual', 'manual.save']);
  await db.exec(`update admin_profiles set allowed_tabs = array['users.delete','users','fields.edit','users.gift_sub']`);
  assert.deepEqual(await savedTabs(), ['users.delete', 'users', 'users.gift_sub']);
  await db.exec(`update admin_profiles set allowed_tabs = array['users.delete']`);
  assert.deepEqual(await savedTabs(), []);
});

test('a photo can be uploaded only by an admin who may save districts of that city', async () => {
  const upload = async () => (await as('authenticated', `select can_upload_district_photo('${district}-1.webp') ok`)).rows[0].ok;
  await db.exec('grant select on admin_profiles, districts to authenticated');
  for (const [tabs, allowed] of [["'manual','manual.save'", true], ["'manual'", false], ["'manual','manual.gis'", false]]) {
    await db.exec(`update admin_profiles set allowed_tabs = array[${tabs}]`);
    assert.equal(await upload(), allowed, tabs);
  }
});

test('visitors read translations but no role can change them or read city visits from the browser', async () => {
  for (const role of ['anon', 'authenticated']) {
    await as(role, 'select * from translations');
    for (const sql of ["insert into translations values('a','b')", "update translations set uk='x'", 'delete from translations',
      'truncate translations', 'select * from popular_cities_view', 'delete from user_subscriptions']) {
      await assert.rejects(as(role, sql), /permission denied/, `${role}: ${sql}`);
    }
  }
  await as('service_role', 'select * from popular_cities_view');
});

test('an administrator session sees only its own subscription', async () => {
  await db.exec(`insert into user_subscriptions(user_id) values ('${user}'), ('${other}')`);
  assert.deepEqual((await as('authenticated', 'select user_id from user_subscriptions')).rows, [{ user_id: user }]);
  await assert.rejects(as('anon', 'select * from user_subscriptions'), /permission denied/);
});

test('favorites and tracked districts work for their owner only', async () => {
  await as('authenticated', `insert into favorite_districts(user_id,district_id) values('${user}','${district}')`);
  await as('authenticated', `insert into user_tracked_districts(district_id) values('${district}') returning *`);
  await assert.rejects(as('authenticated', `insert into favorite_districts(user_id,district_id) values('${other}','${district}')`), /row-level security/);
  for (const table of ['favorite_districts', 'user_tracked_districts']) {
    assert.equal((await as('authenticated', `select * from ${table}`, other)).rows.length, 0);
    assert.equal((await as('authenticated', `delete from ${table} returning id`, other)).rows.length, 0);
    await assert.rejects(as('authenticated', `update ${table} set user_id='${other}'`), /permission denied/);
    await assert.rejects(as('anon', `select * from ${table}`), /permission denied/);
    assert.equal((await as('authenticated', `delete from ${table} returning id`)).rows.length, 1);
  }
});

test('a comment cannot choose its author, date or visibility, or be edited from the browser', async () => {
  const insert = (columns, values) => as('authenticated', `insert into district_comments(district_id,content,rating,${columns}) values('${district}','ok',5,${values}) returning *`);
  assert.equal((await insert('user_id', `'${user}'`)).rows.length, 1);
  await assert.rejects(insert('user_id', `'${other}'`), /row-level security/);
  await assert.rejects(insert('user_id,created_at', `'${user}','2020-01-01'`), /permission denied/);
  await assert.rejects(insert('user_id,is_hidden', `'${user}',false`), /permission denied/);
  await assert.rejects(as('authenticated', "update district_comments set content='x'"), /permission denied/);
  await assert.rejects(as('anon', 'delete from district_comments'), /permission denied/);
});

test('an account with tracked districts, messages and notifications can be deleted', async () => {
  await db.exec(`insert into user_tracked_districts(user_id) values('${other}'); insert into contacts_messages(user_id) values('${other}');
    insert into global_notifications(created_by) values('${other}'); delete from auth.users where id='${other}'`);
  assert.equal((await db.query('select * from user_tracked_districts')).rows.length, 0);
  assert.equal((await db.query('select user_id from contacts_messages')).rows[0].user_id, null);
  assert.equal((await db.query('select created_by from global_notifications')).rows[0].created_by, null);
  await db.exec(`insert into auth.users values('${other}')`);
});

test('a new table is closed for the browser until a migration opens it', async () => {
  await db.exec('create table future_table(id int)');
  for (const role of ['anon', 'authenticated']) await assert.rejects(as(role, 'select * from future_table'), /permission denied/);
});
