import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';

let handler, access, calls, failure;
const query = () => {
  const q = new Proxy({}, { get: (_, key) => key === 'then'
    ? resolve => resolve({ data: null, error: failure })
    : (...args) => { calls.push([key, ...args]); return q; } });
  return q;
};
const db = { from: () => query(), rpc: (...args) => { calls.push(['rpc', ...args]); return query(); } };
globalThis.endpointFixture = { verify: async () => access };
globalThis.Deno = { serve: value => { handler = value; }, env: { get: () => undefined } };
const plugin = { name: 'fixture', setup(b) {
  b.onResolve({ filter: /\/auth\.ts$/ }, () => ({ path: 'auth', namespace: 'fixture' }));
  b.onLoad({ filter: /.*/, namespace: 'fixture' }, () => ({ contents: 'export const verifyAdminUser=()=>globalThis.endpointFixture.verify();' }));
} };
async function load(name) {
  const bundle = await build({ entryPoints: [`supabase/functions/${name}/index.ts`], bundle: true, write: false, format: 'esm', platform: 'node', plugins: [plugin] });
  await import('data:text/javascript;base64,' + Buffer.from(bundle.outputFiles[0].text).toString('base64'));
  return handler;
}
const translations = await load('admin-translations-manage');
const geography = await load('admin-geo-manage');
const send = (target, body, method = 'POST') => target(new Request('https://fixture.invalid', { method, body: method === 'POST' ? JSON.stringify(body) : undefined }));
beforeEach(() => {
  calls = []; failure = null;
  access = { supabaseAdmin: db, user: { id: 'actor' }, role: 'super_admin', isSuperAdmin: true, allowedTabs: [], assignedCities: [] };
});

test('a city boundary file larger than a megabyte can be imported', async () => {
  const geojson = { type: 'FeatureCollection', note: 'x'.repeat(1_300_000) };
  const response = await send(geography, { action: 'import_geojson', payload: { cityId: 'city', geojson } });
  assert.equal(response.status, 200);
  assert.equal(calls[0][1], 'admin_geography_action');
});
test('requests above the endpoint limit are refused before any write', async () => {
  assert.equal((await send(translations, { action: 'insert', payload: { uk: 'x'.repeat(300_000) } })).status, 413);
  assert.equal(calls.length, 0);
});
test('an admin who may only add translations cannot change or delete them', async () => {
  Object.assign(access, { role: 'admin', isSuperAdmin: false, allowedTabs: ['translations', 'translations.add'] });
  for (const [action, payload] of [['update', { key: 'a', updates: { uk: 'b' } }], ['delete', { key: 'a' }], ['delete_many', { keys: ['a'] }]]) {
    assert.equal((await send(translations, { action, payload })).status, 403);
  }
  assert.equal((await send(translations, { action: 'save', payload: [{ translation_key: 'a', uk: 'b' }] })).status, 400);
  assert.ok(!calls.some(([name]) => ['update', 'delete', 'upsert', 'insert'].includes(name)));
});
test('too many keys are refused instead of being deleted partly', async () => {
  const keys = Array.from({ length: 1000 }, (_, index) => `key.${index}`);
  assert.equal((await send(translations, { action: 'delete_many', payload: { keys } })).status, 400);
  assert.ok(!calls.some(([name]) => name === 'delete'));
});
test('database details stay on the server; conflicts are explained', async t => {
  t.mock.method(console, 'error', () => {});
  failure = { code: 'XX000', message: 'private SQL detail' };
  const response = await send(translations, { action: 'insert', payload: { translation_key: 'a', uk: 'text' } });
  assert.equal(response.status, 503);
  assert.doesNotMatch(await response.text(), /private/);
  failure = { code: '23505', message: 'duplicate key value violates private_index' };
  const conflict = await send(translations, { action: 'insert', payload: { translation_key: 'a', uk: 'text' } });
  assert.equal(conflict.status, 409);
  assert.doesNotMatch(await conflict.text(), /private/);
});
test('preflight and other methods never reach the handler', async () => {
  assert.equal((await send(translations, null, 'OPTIONS')).status, 200);
  assert.equal((await send(translations, null, 'GET')).status, 405);
  assert.equal(calls.length, 0);
});
test('a translation write is limited to the known languages and never renames a key', async () => {
  for (const [action, payload] of [
    ['insert', { translation_key: '', uk: 'text' }], ['insert', { translation_key: 'a' }], ['insert', { translation_key: 'a', id: 1 }],
    ['update', { key: 'a', updates: { uk: 5 } }], ['update', { key: 'a', updates: { updated_at: 'now' } }],
  ]) assert.equal((await send(translations, { action, payload })).status, 400, JSON.stringify(payload));
  assert.ok(!calls.some(([name]) => ['update', 'insert'].includes(name)));
});
