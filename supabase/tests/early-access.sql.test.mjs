import { test, before, beforeEach, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';

const db = new PGlite();
const user = '11111111-1111-4111-8111-111111111111';
const other = '22222222-2222-4222-8222-222222222222';
const read = name => readFile(new URL(`../migrations/${name}`, import.meta.url), 'utf8');

before(async () => {
  await db.exec(`create role anon; create role authenticated; create role service_role bypassrls;
    create schema auth; create table auth.users(id uuid primary key, email text, email_confirmed_at timestamptz);
    create function public.audit_admin_row_mutation() returns trigger language plpgsql as $$ begin return coalesce(new, old); end $$;
    insert into auth.users values ('${user}','Me@Example.pl',now()), ('${other}','other@example.pl',null);`);
  await db.exec(await read('20261011104114_ai_request_quotas.sql'));
  const sql = await read('20261224010000_early_access_signups.sql');
  await db.exec(sql);
  await db.exec(sql);
});
after(() => db.close());
beforeEach(() => db.exec('truncate public.early_access_signups, public.ai_request_usage'));
const join = async (email, uid = null, plan = null, note = null) =>
  (await db.query('select public.join_early_access($1,$2,$3,$4,$5) ok', [email, uid, plan, note, 'uk'])).rows[0].ok;
const entries = async () => (await db.query('select email, user_id, plan, note from public.early_access_signups order by email')).rows;

test('a visitor adds an address once and cannot change an existing entry', async () => {
  assert.equal(await join(' A@B.pl ', null, 'weekly', 'first'), true);
  assert.equal(await join('a@b.pl', null, 'realtor', 'second'), true);
  assert.deepEqual(await entries(), [{ email: 'a@b.pl', user_id: null, plan: 'weekly', note: 'first' }]);
});
test('an account keeps one entry and may correct it', async () => {
  await join('a@b.pl', user, 'weekly');
  await join('a@b.pl', user, 'realtor', 'more cities');
  await join('new@b.pl', user, 'premium');
  assert.deepEqual(await entries(), [{ email: 'new@b.pl', user_id: user, plan: 'premium', note: null }]);
});
test('only the owner of a confirmed address takes over an entry left before registration', async () => {
  await join('me@example.pl', null, 'weekly');
  await join('other@example.pl', null, 'weekly');
  await join('me@example.pl', user, 'realtor');
  await join('other@example.pl', other, 'realtor');
  assert.deepEqual((await entries()).map(row => [row.user_id, row.plan]), [[user, 'realtor'], [null, 'weekly']]);
});
test('sign-ups without an account have an hourly ceiling that accounts do not share', async () => {
  await db.exec("insert into public.early_access_signups(email) select 'v'||n||'@b.pl' from generate_series(1,200) n");
  assert.equal(await join('late@b.pl'), false);
  assert.equal(await join('late@b.pl', user), true);
});
test('deleting an account removes its address, and the browser cannot reach the table', async () => {
  await db.exec('begin');
  await join('a@b.pl', user);
  await db.exec(`delete from auth.users where id='${user}'`);
  assert.deepEqual(await entries(), []);
  await db.exec('rollback');
  for (const role of ['anon', 'authenticated']) {
    await db.exec(`set role ${role}`);
    await assert.rejects(db.query('select * from public.early_access_signups'), /permission denied/);
    await assert.rejects(join('x@y.pl'), /permission denied/);
    await db.exec('reset role');
  }
});
test('the AI chat has a daily ceiling for the whole site', async () => {
  const claim = async uid => (await db.query('select public.claim_ai_request($1,30,100) ok', [uid])).rows[0].ok;
  assert.equal(await claim(user), true);
  await db.exec("update public.ai_request_usage set request_count = 1000 where window_seconds = 86400");
  assert.equal(await claim(other), false);
});
