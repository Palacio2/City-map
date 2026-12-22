import { test } from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';

let handler, access;
globalThis.Deno = { serve: value => { handler = value; } };
const bundle = await build({ entryPoints: ['supabase/functions/admin-dashboard-stats/index.ts'], bundle: true, write: false, format: 'esm', platform: 'node',
  plugins: [{ name: 'fixture', setup(b) {
    b.onResolve({ filter: /_shared\/auth\.ts$/ }, () => ({ path: 'auth', namespace: 'fixture' }));
    b.onLoad({ filter: /.*/, namespace: 'fixture' }, () => ({ contents: 'export const corsHeaders={};export const verifyAdminUser=async()=>globalThis.dashboardAccess();' }));
  } }] });
globalThis.dashboardAccess = () => access;
await import('data:text/javascript;base64,' + Buffer.from(bundle.outputFiles[0].text).toString('base64'));

// Mimics server-side caps: 50 users by default, at most 1000 rows per select.
function database(users, districts) {
  const scopes = [];
  const from = table => {
    let range = [0, 999];
    const q = { select: () => q, eq: () => q, order: () => q, in: (...args) => { scopes.push(args); return q; },
      range: (...args) => { range = args; return q; },
      maybeSingle: async () => ({ data: { assigned_cities: ['own'] }, error: null }),
      then: resolve => { assert.equal(table, 'districts'); resolve({ data: districts.slice(range[0], range[1] + 1), error: null }); } };
    return q;
  };
  const listUsers = async ({ page = 1, perPage = 50 } = {}) => ({ data: { users: users.slice((page - 1) * perPage, page * perPage) }, error: null });
  return { scopes, client: { from, auth: { admin: { listUsers } } } };
}
const request = () => handler(new Request('https://fixture.invalid', { method: 'POST', body: JSON.stringify({ days: 7 }) }));

test('dashboard counts every registration and district, not only the first page', async () => {
  const users = Array.from({ length: 620 }, () => ({ created_at: new Date().toISOString() }));
  const districts = Array.from({ length: 1201 }, (_, id) => ({ id, city_id: 'own', is_available: true }));
  for (const isSuperAdmin of [true, false]) {
    const db = database(users, districts);
    access = { supabaseAdmin: db.client, isSuperAdmin, hasTab: () => true, user: { id: 'actor' } };
    const response = await request();
    assert.equal(response.status, 200);
    const { stats, chartData } = await response.json();
    assert.equal(chartData.reduce((sum, day) => sum + day.value, 0), 620);
    assert.equal(stats.totalDistricts, 1201);
    assert.equal(stats.publishedDistricts, 1201);
    assert.equal(db.scopes.length > 0, !isSuperAdmin);
    assert.ok(db.scopes.every(([column, cities]) => column === 'city_id' && cities.includes('own')));
  }
});
