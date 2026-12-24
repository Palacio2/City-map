import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { fullSchema } from './lib/full-schema.mjs';

let db;
before(async () => { db = await fullSchema(); });
after(() => db?.close());

const column = async (sql, params) => (await db.query(sql, params)).rows.map(row => Object.values(row)[0]);

test('row level security is on for every table', async () => {
  assert.deepEqual(await column(`select relname from pg_class where relnamespace = 'public'::regnamespace and relkind = 'r' and not relrowsecurity order by 1`), []);
});

test('the browser can call only the intended functions', async () => {
  const callable = role => column(`select distinct proname::text from pg_proc p where pronamespace = 'public'::regnamespace and prorettype <> 'trigger'::regtype
    and has_function_privilege($1, p.oid, 'execute') and not exists (select 1 from pg_depend d where d.objid = p.oid and d.deptype = 'e') order by 1`, [role]);
  assert.deepEqual(await callable('anon'), []);
  assert.deepEqual(await callable('authenticated'), ['accept_terms', 'can_upload_district_photo', 'get_popular_districts_stats',
    'get_weekly_activity_stats', 'increment_user_time', 'register_comparison_event', 'track_district_visit', 'update_user_time']);
});

test('the browser can write only to the intended tables', async () => {
  const writable = role => column(`select relname::text from pg_class c where relnamespace = 'public'::regnamespace and relkind in ('r', 'v')
    and (has_table_privilege($1, c.oid, 'insert, update, delete, truncate') or has_any_column_privilege($1, c.oid, 'insert, update')) order by 1`, [role]);
  assert.deepEqual(await writable('anon'), []);
  assert.deepEqual(await writable('authenticated'), ['district_comments', 'favorite_districts', 'user_tracked_districts']);
});

const directory = new URL('./', import.meta.url);
for (const name of (await readdir(directory)).filter(file => file.endsWith('.sql'))) {
  test(`${name} passes on the full schema`, async () => {
    const sql = await readFile(new URL(name, directory), 'utf8');
    // Files without their own transaction are rolled back here.
    try { await db.exec(/^begin;/m.test(sql) ? sql : `begin;${sql};rollback;`); } finally { await db.exec('rollback; reset role;'); }
  });
}
