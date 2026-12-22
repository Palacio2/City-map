import { test } from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';

let handler, access;
globalThis.Deno = { serve: value => { handler = value; } };
const bundle = await build({ entryPoints: ['supabase/functions/admin-comments-manage/index.ts'], bundle: true, write: false, format: 'esm', platform: 'node',
  plugins: [{ name: 'fixture', setup(b) {
    b.onResolve({ filter: /\/auth\.ts$/ }, () => ({ path: 'auth', namespace: 'fixture' }));
    b.onLoad({ filter: /.*/, namespace: 'fixture' }, () => ({ contents: 'export const corsHeaders={};export const verifyAdminUser=async()=>globalThis.commentsAccess();' }));
  } }] });
globalThis.commentsAccess = () => access;
await import('data:text/javascript;base64,' + Buffer.from(bundle.outputFiles[0].text).toString('base64'));

function login(isSuperAdmin, assignedCities) {
  let rows = [{ id: 'own', districts: { city_id: 'city-a' } }, { id: 'foreign', districts: { city_id: 'city-b' } }];
  const writes = [];
  const from = () => {
    let write = null, id, cities, range = [0, 999];
    const matching = () => rows.filter(row => (!id || row.id === id) && (!cities || cities.includes(row.districts.city_id)));
    const q = { select: () => q, order: () => q, range: (...args) => { range = args; return q; },
      in: (column, values) => { assert.equal(column, 'districts.city_id'); cities = values; return q; },
      eq: (_, value) => { id = value; return q; },
      update: () => { write = 'hide'; return q; }, delete: () => { write = 'delete'; return q; },
      maybeSingle: async () => ({ data: matching()[0] ?? null, error: null }),
      then: resolve => { if (write) writes.push([write, id]); resolve({ data: matching().slice(range[0], range[1] + 1), error: null }); } };
    return q;
  };
  access = { supabaseAdmin: { from }, role: isSuperAdmin ? 'super_admin' : 'admin', allowedTabs: ['comments', 'comments.hide', 'comments.delete'], isSuperAdmin, assignedCities };
  return writes;
}
const call = async (action, payload) => {
  const response = await handler(new Request('https://fixture.invalid', { method: 'POST', body: JSON.stringify({ action, payload }) }));
  return { status: response.status, body: await response.json() };
};

test('a moderator sees and changes only comments in assigned cities', async () => {
  const writes = login(false, ['city-a']);
  assert.deepEqual((await call('getComments')).body.data.map(row => row.id), ['own']);
  for (const action of ['hideComment', 'deleteComment']) {
    for (const id of ['foreign', 'missing']) assert.equal((await call(action, { id, isHidden: true })).status, 403);
    assert.equal((await call(action, { id: 'own', isHidden: true })).status, 200);
  }
  assert.deepEqual(writes, [['hide', 'own'], ['delete', 'own']]);
});

test('a moderator without cities sees nothing; a super admin sees everything', async () => {
  login(false, []);
  assert.deepEqual((await call('getComments')).body.data, []);
  const writes = login(true, []);
  assert.equal((await call('getComments')).body.data.length, 2);
  assert.equal((await call('deleteComment', { id: 'foreign' })).status, 200);
  assert.deepEqual(writes, [['delete', 'foreign']]);
});
