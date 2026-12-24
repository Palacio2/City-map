import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';

const db = new PGlite();
const owner = '11111111-1111-4111-8111-111111111111';
const second = '22222222-2222-4222-8222-222222222222';
const read = name => readFile(new URL(`../migrations/${name}`, import.meta.url), 'utf8');
const asAdmin = actor => db.query("select set_config('request.jwt.claims',$1,false),set_config('request.headers',$2,false)",
  [JSON.stringify({ role: 'service_role' }), JSON.stringify({ 'x-citymaps-admin-actor': actor })]);
const lastLog = async () => (await db.query('select * from audit_logs order by created_at desc limit 1')).rows[0];
async function asRole(role, sql) {
  await db.exec(`set role ${role}`);
  try { return await db.query(sql); } finally { await db.exec('reset role'); }
}

before(async () => {
  await db.exec(`create role anon; create role authenticated; create role service_role bypassrls;
    create schema auth; create table auth.users(id uuid primary key, raw_app_meta_data jsonb, updated_at timestamptz);
    insert into auth.users(id) values('${owner}'),('${second}');
    create table admin_profiles(user_id uuid primary key references auth.users on delete cascade, role text, allowed_tabs text[], assigned_cities uuid[]);
    insert into admin_profiles values('${owner}','super_admin','{dashboard}','{}'),('${second}','admin','{dashboard}','{}');
    create table audit_logs(id uuid primary key default gen_random_uuid(), admin_id uuid references auth.users on delete set null,
      action text not null, target_table text, record_id text, old_data jsonb, new_data jsonb, created_at timestamptz default clock_timestamp());
    insert into audit_logs(admin_id,action) values('${owner}','before');
    create function get_total_users() returns integer language sql security definer as $$ select 1 $$;
    ${['fields_config', 'field_groups', 'translations', 'scraper_rules', 'contacts_messages', 'global_notifications', 'district_comments']
      .map(name => `create table ${name}(id uuid);`).join('')}`);
  await db.exec(await read('20261017125702_bind_admin_mutations_to_audit.sql'));
  const migration = await read('20261224060000_roles_and_audit.sql');
  await db.exec(migration); await db.exec(migration);
  await db.exec('grant select, insert on audit_logs to service_role; grant all on admin_profiles to service_role;');
});
after(() => db.close());

test('a new function is closed for the browser until a migration opens it', async () => {
  await db.exec('create function fresh() returns int language sql security definer as $$ select 1 $$');
  for (const role of ['anon', 'authenticated']) await assert.rejects(asRole(role, 'select fresh()'), /permission denied/);
  await assert.rejects(db.query('select get_total_users()'), /does not exist/);
});
test('granted and removed rights are visible in one record', async () => {
  await asAdmin(owner);
  await db.query('update admin_profiles set allowed_tabs=$1 where user_id=$2', [['dashboard', 'users'], second]);
  const log = await lastLog();
  assert.equal(log.record_id, second);
  assert.deepEqual(log.old_data, { allowed_tabs: ['dashboard'] });
  assert.deepEqual(log.new_data, { source: 'server_row_trigger', changed_fields: ['allowed_tabs'], allowed_tabs: ['dashboard', 'users'] });
});
test('a role change leaves one record with the previous role, and later changes are audited again', async () => {
  await asAdmin(owner);
  const count = async () => (await db.query('select count(*)::int n from audit_logs')).rows[0].n;
  const before = await count();
  await db.query("select set_admin_role($1,$2,'super_admin')", [owner, second]);
  assert.equal(await count(), before + 1);
  assert.deepEqual([(await lastLog()).old_data, (await lastLog()).new_data], [{ role: 'admin' }, { role: 'super_admin' }]);
  await db.query('update admin_profiles set assigned_cities=$1 where user_id=$2', [[owner], second]);
  assert.equal(await count(), before + 2);
});
test('a demoted super admin cannot demote the one who is left', async () => {
  await db.query("select set_admin_role($1,$2,'user')", [second, owner]);
  await assert.rejects(db.query("select set_admin_role($1,$2,'user')", [owner, second]), /Super admin required/);
  assert.equal((await db.query("select count(*)::int n from admin_profiles where role='super_admin'")).rows[0].n, 1);
});
test('records cannot be changed with the server key and keep the author of a deleted account', async () => {
  for (const sql of ["update audit_logs set action='x'", 'delete from audit_logs', 'truncate audit_logs']) {
    await assert.rejects(asRole('service_role', sql), /permission denied/);
  }
  // The account itself is deleted by the Auth service, without the headers of an admin request.
  await db.query("select set_config('request.jwt.claims','',false),set_config('request.headers','',false)");
  await db.query('delete from auth.users where id=$1', [owner]);
  const logs = (await db.query("select admin_id, actor_id from audit_logs where action in ('before','admin_update')")).rows;
  assert.ok(logs.length >= 3);
  assert.ok(logs.every(log => log.admin_id === null && log.actor_id === owner));
});
