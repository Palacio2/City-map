import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeAdminProfile } from '../../shared/authorization.ts';
import { loadHandler } from './lib/handler.mjs';

const calls = [];
const tables = {
  autopilot_settings: { enabled: true },
  autopilot_cities: [{ name: 'Toruń', state: 'collected', error: null, problems: [{ code: 'no_districts' }], city_id: 'own' }, { name: 'Płock', state: 'waiting', error: null, problems: [], city_id: null },
    { name: 'Radom', state: 'failed', error: 'x', problems: [], city_id: null }],
  district_photo_candidates: [{ district_id: 'd1', path: 'd1-1.jpg', title: 'a.jpg', author: 'Jan', license: 'CC0', license_url: null, source_url: 'https://commons.wikimedia.org/a', districts: { name: 'Bielany', city_id: 'own', cities: { name: 'Toruń' } } }],
  cities: [{ id: 'own', name: 'Toruń', country_id: 'pl', data_state: 'collected' }],
};
const db = {
  rpc: async (name, args) => { calls.push([name, args]); return { data: name === 'decide_district_photos' && !args.p_approve ? ['d1-1.jpg'] : null, error: null }; },
  storage: { from: () => ({
    createSignedUrls: async paths => ({ data: paths.map(path => ({ signedUrl: `https://signed/${path}` })), error: null }),
    remove: async paths => { calls.push(['remove', paths]); return { data: [], error: null }; },
  }) },
  from: table => { const query = new Proxy({}, { get: (_, key) => key === 'then' ? resolve => resolve({ data: tables[table], error: null }) : () => query }); return query; },
};
const call = await loadHandler('admin-autopilot', { auth: 'export const corsHeaders={};export const verifyAdminUser=async()=>globalThis.autopilotAccess;' });
const as = (role, tabs = ['manual', 'parser', 'manual.save']) => {
  globalThis.autopilotAccess = { ...normalizeAdminProfile({ role, assigned_cities: ['own'], allowed_tabs: tabs }), user: { id: 'actor' }, supabaseAdmin: db };
};

test('the overview joins cities with the reasons to check them', async () => {
  as('super_admin');
  const { body } = await call('', { action: 'overview' });
  assert.equal(body.enabled, true);
  assert.equal(body.waiting, 1);
  assert.deepEqual(body.failed, [{ name: 'Radom', error: 'x' }]);
  assert.deepEqual(body.cities[0].problems, [{ code: 'no_districts' }]);
});

test('an admin verifies only an assigned city and cannot use the switch', async () => {
  as('admin');
  assert.equal((await call('', { action: 'verify', cityId: 'own' })).status, 200);
  assert.deepEqual(calls, [['verify_city', { p_actor: 'actor', p_city: 'own' }]]);
  assert.equal((await call('', { action: 'verify', cityId: 'foreign' })).status, 403);
  assert.equal((await call('', { action: 'set_enabled', enabled: true })).status, 403);
  as('admin', ['parser']);
  assert.equal((await call('', { action: 'verify', cityId: 'own' })).status, 403);
  assert.equal(calls.length, 1);
});

test('photos are shown by closed links, and a refused one is deleted', async () => {
  as('admin');
  calls.length = 0;
  assert.equal((await call('', { action: 'overview' })).body.photos, 1);
  assert.deepEqual((await call('', { action: 'photos' })).body, [{ district_id: 'd1', title: 'a.jpg', author: 'Jan', license: 'CC0', license_url: null, source_url: 'https://commons.wikimedia.org/a', url: 'https://signed/d1-1.jpg', district: 'Bielany', city: 'Toruń' }]);
  assert.equal((await call('', { action: 'approve_photos', districtIds: ['d1'] })).status, 200);
  assert.equal((await call('', { action: 'reject_photos', districtIds: ['d1'] })).status, 200);
  assert.deepEqual(calls, [['decide_district_photos', { p_actor: 'actor', p_districts: ['d1'], p_approve: true }],
    ['decide_district_photos', { p_actor: 'actor', p_districts: ['d1'], p_approve: false }], ['remove', ['d1-1.jpg', 'small/d1-1.jpg']]]);
  assert.equal((await call('', { action: 'approve_photos', districtIds: [] })).status, 400);
  as('admin', ['parser']);
  assert.equal((await call('', { action: 'approve_photos', districtIds: ['d1'] })).status, 403);
});
