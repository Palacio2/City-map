import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';
import { FEEDBACK_STATUSES } from '../../shared/feedback.ts';
import { USER_ROLES } from '../../shared/permissions.ts';

const db = new PGlite();
before(async () => {
  await db.exec(`create role anon; create role authenticated;
    create table user_district_visits(district_id int); create table user_tracked_districts(district_id int); create table user_comparison_history(user_id int);
    create table contacts_messages(id int, status text); insert into contacts_messages values(1,'old value');
    create table admin_profiles(user_id int primary key, role text, updated_at timestamptz default '2020-01-01',
      constraint admin_profiles_role_check check (role in ('user','admin','super_admin','moderator')));
    insert into admin_profiles(user_id, role) values(1,'moderator'),(2,'admin');
    create table district_geo_data(id int, updated_at timestamptz default '2020-01-01'); insert into district_geo_data values(1);
    create table district_comments(id int, updated_at timestamptz);`);
  const sql = await readFile(new URL('../migrations/20261224070000_indexes_and_constraints.sql', import.meta.url), 'utf8');
  await db.exec(sql); await db.exec(sql);
});
after(() => db.close());

test('the database accepts exactly the roles and statuses of the code', async () => {
  for (const role of USER_ROLES) await db.query('update admin_profiles set role=$1 where user_id=2', [role]);
  await assert.rejects(db.query("update admin_profiles set role='moderator' where user_id=2"), /role_check/);
  assert.equal((await db.query('select role from admin_profiles where user_id=1')).rows[0].role, 'user');
  for (const status of FEEDBACK_STATUSES) await db.query('insert into contacts_messages values(2,$1)', [status]);
  await assert.rejects(db.query("insert into contacts_messages values(3,'anything')"), /status_check/);
});
test('a change of the borders changes its date', async () => {
  await db.query('update district_geo_data set id=2');
  assert.ok((await db.query("select updated_at > now() - interval '1 minute' fresh from district_geo_data")).rows[0].fresh);
});
