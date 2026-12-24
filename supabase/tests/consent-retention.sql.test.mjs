import { test, before, beforeEach, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';

const db = new PGlite();
const user = '11111111-1111-4111-8111-111111111111', other = '22222222-2222-4222-8222-222222222222';
before(async () => {
  await db.exec(`create role anon; create role authenticated; create role service_role bypassrls;
    create schema auth; grant usage on schema auth to anon, authenticated;
    create table auth.users(id uuid primary key, email text);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.uid',true),'')::uuid $$;
    create table user_stats(user_id uuid unique, is_terms_accepted boolean default false, terms_accepted_at timestamptz);
    grant select, insert(user_id,is_terms_accepted,terms_accepted_at), update(user_id,is_terms_accepted,terms_accepted_at) on user_stats to authenticated;
    create table contacts_messages(id uuid primary key default gen_random_uuid(), user_id uuid, email text, screenshot_url text, consent_accepted boolean default true, created_at timestamptz default now());
    create table early_access_signups(email text, created_at timestamptz default now());
    create table ai_system_logs(user_id uuid, user_email text, created_at timestamptz default now());
    create table audit_logs(action text, created_at timestamptz default now());
    create table contact_request_limits(user_id uuid);
    create table stripe_webhook_receipts(processed_at timestamptz default now());
    create table feedback_deletion_jobs(message_id uuid primary key, screenshot_url text not null);
    create table billing_account_deletions(user_id uuid, checkout_snapshot jsonb);
    insert into auth.users values ('${user}','Me@example.com'), ('${other}','other@example.com');`);
  const sql = await readFile(new URL('../migrations/20261224040000_consent_and_retention.sql', import.meta.url), 'utf8');
  await db.exec(sql);
  await db.exec(sql);
});
after(() => db.close());
beforeEach(() => db.exec('truncate user_stats, contacts_messages, early_access_signups, ai_system_logs, audit_logs, feedback_deletion_jobs'));
async function as(role, sql, uid = user) {
  await db.exec(`select set_config('test.uid','${uid}',false); set role ${role}`);
  try { return (await db.query(sql)).rows; } finally { await db.exec('reset role'); }
}
const count = async table => Number((await db.query(`select count(*) n from ${table}`)).rows[0].n);

test('consent is recorded with the time and edition set by the database', async () => {
  await as('authenticated', "select accept_terms('2026-12-24')");
  const [first] = (await db.query('select *, now() - terms_accepted_at < interval \'1 minute\' fresh from user_stats')).rows;
  assert.deepEqual([first.user_id, first.is_terms_accepted, first.terms_version, first.fresh], [user, true, '2026-12-24', true]);
  await as('authenticated', "select accept_terms('2026-12-24')");
  assert.deepEqual((await db.query('select terms_accepted_at from user_stats')).rows[0].terms_accepted_at, first.terms_accepted_at);
  await assert.rejects(as('authenticated', "select accept_terms('latest')"), /Invalid terms version/);
  await assert.rejects(as('anon', "select accept_terms('2026-12-24')", ''), /permission denied/);
  await assert.rejects(as('authenticated', "update user_stats set terms_accepted_at='2020-01-01'"), /permission denied/);
});
test('a deleted account leaves no messages, sign-ups or chat logs, and others keep theirs', async () => {
  for (const [id, email] of [[user, 'me@example.com'], [other, 'other@example.com']]) await db.exec(`
    insert into contacts_messages(user_id,email) values ('${id}','${email}'), (null,'${email}');
    insert into early_access_signups(email) values ('${email}'); insert into ai_system_logs values ('${id}','${email}');`);
  await as('service_role', `select forget_account_data('${user}')`);
  for (const [table, left] of [['contacts_messages', 2], ['early_access_signups', 1], ['ai_system_logs', 1]]) assert.equal(await count(table), left, table);
  await assert.rejects(as('authenticated', `select forget_account_data('${other}')`), /permission denied/);
});
test('records older than twelve months go, newer ones stay, pictures are queued for removal', async () => {
  for (const age of ['13 months', '11 months']) await db.exec(`
    insert into contacts_messages(email,screenshot_url,created_at) values ('a@b.c','pic',now()-interval '${age}');
    insert into early_access_signups values ('a@b.c',now()-interval '${age}');
    insert into audit_logs values ('x',now()-interval '${age}');`);
  await as('service_role', 'select purge_expired_data()');
  for (const table of ['contacts_messages', 'early_access_signups', 'audit_logs', 'feedback_deletion_jobs']) assert.equal(await count(table), 1, table);
  await assert.rejects(as('authenticated', 'select purge_expired_data()'), /permission denied/);
});
