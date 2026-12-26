import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadHandler, queryLog } from './lib/handler.mjs';

const AUTH = { auth: 'export const corsHeaders={};export const verifyAdminUser=async()=>globalThis.adminAccess;' };
const admin = (allowedTabs, result = () => ({ data: [], error: null })) => {
  const { log, db } = queryLog(result);
  globalThis.adminAccess = { supabaseAdmin: db, user: { id: 'actor' }, role: 'admin', isSuperAdmin: false, allowedTabs, assignedCities: [] };
  return log;
};
const wrote = log => log.some(({ steps }) => steps.some(([method]) => ['insert', 'update', 'delete'].includes(method)));

test('fields: every action needs its own right', async () => {
  const call = await loadHandler('admin-fields-manage', AUTH);
  const field = { field_code: 'schools_count', ui_group: 'education', labels: { uk: 'Школи', en: 'Schools', pl: 'Szkoły' } };
  const actions = { create_field: ['fields.add', field], update_field: ['fields.edit', { id: '1', updates: field }], delete_field: ['fields.delete', { id: '1' }] };
  for (const [action, [right, payload]] of Object.entries(actions)) {
    let log = admin(['fields']);
    assert.equal((await call('', { action, payload })).status, 403, action);
    assert.equal(wrote(log), false);
    log = admin(['fields', right]);
    assert.equal((await call('', { action, payload })).status, 200, action);
    assert.equal(wrote(log), true);
  }
});

test('fields: a wrong value never reaches the database', async () => {
  const call = await loadHandler('admin-fields-manage', AUTH);
  const log = admin(['fields', 'fields.add', 'fields.edit', 'fields.delete']);
  const field = { field_code: 'schools_count', ui_group: 'education', labels: { uk: 'Школи', en: 'Schools', pl: 'Szkoły' } };
  for (const [action, payload] of [
    ['create_field', { ...field, field_code: 'Bad code' }], ['create_field', { ...field, ui_group: ' ' }], ['create_field', { field_code: 'x' }],
    ['create_field', { ...field, is_premium: 'yes' }], ['create_field', { ...field, data_type: 'json' }],
    ['create_field', { ...field, labels: undefined }], ['update_field', { id: '1', updates: { labels: { uk: 'Школи', en: 'Schools', pl: ' ' } } }],
    ['update_field', { updates: field }], ['delete_field', {}], ['drop_everything', {}],
  ]) assert.equal((await call('', { action, payload })).status, 400, JSON.stringify(payload));
  assert.equal(wrote(log), false);
});

test('notifications: reading and sending are separate rights, the author comes from the session', async () => {
  const call = await loadHandler('admin-notifications-manage', AUTH);
  let log = admin(['notifications'], () => ({ data: [{ id: '1' }], error: null }));
  assert.deepEqual((await call('', { action: 'get_all' })).body, { notifications: [{ id: '1' }] });
  assert.equal((await call('', { action: 'create', payload: { message: 'Hi' } })).status, 403);
  assert.equal(log.length, 1);

  log = admin(['notifications', 'notifications.send']);
  for (const payload of [{}, { message: 5 }, { message: 'x'.repeat(501) }]) assert.equal((await call('', { action: 'create', payload })).status, 400);
  assert.equal(log.length, 0);
  assert.equal((await call('', { action: 'create', payload: { message: 'Hi', is_active: 'false' } })).status, 200);
  assert.deepEqual(log[0].args, { p_actor: 'actor', p_action: 'create', p_payload: { message: 'Hi', is_active: false } });
  assert.equal((await call('', { action: 'delete', payload: { id: '1' } })).status, 200);
  assert.deepEqual(log[1].steps, [['delete'], ['eq', 'id', '1']]);
});

test('locations: only public columns, decoded names, no error details', async () => {
  let failing = false;
  const { log, db } = queryLog(name => failing ? { data: null, error: new Error('secret detail') } : { error: null, data: name === 'district_geo_data' ? [{ geojson: 'borders' }] : name === 'cities'
    ? [{ name: 'Łódź', is_available: true, countries: { name: 'Poland' } }]
    : name === 'countries' ? [{ name: 'Poland', is_available: true }]
      : cities });
  const row = { country_name: 'Poland', city_name: 'Łódź', is_available: true, districts_count: 2, total_visits: 7 };
  let cities = [{ ...row, city_id: 'c1', outline: 'M0 0Z' }];
  globalThis.locationsDb = db;
  const call = await loadHandler('cityCountrySelect', {
    security: 'export const getPublicClient=()=>globalThis.locationsDb;export const getDistrictDataClient=getPublicClient;',
    cityOutline: 'export const cityOutline=borders=>{if(globalThis.undrawable)throw new Error("no");return "M"+borders.join();};',
  });
  assert.deepEqual((await call('/countries')).body, [{ name: 'Poland', is_available: true }]);
  assert.deepEqual((await call(`/cities/${encodeURIComponent('Nowa Zelandia')}`)).body, [{ name: 'Łódź', is_available: true }]);
  assert.ok(log[1].steps.some(step => step[0] === 'eq' && step[2] === 'Nowa Zelandia'));
  assert.deepEqual((await call('/popular-cities')).body, [{ id: 'Poland_Łódź', city: 'Łódź', country: 'Poland', is_available: true, districtsCount: 2, visits: 7, outline: 'M0 0Z' }]);
  // Shapes of new cities are drawn once and kept, a few in one request.
  cities = ['c1', 'c2', 'c3'].map(city_id => ({ ...row, city_id, outline: null }));
  const saved = () => log.filter(({ name }) => name === 'city_outlines').map(({ steps }) => steps[0][1]);
  assert.deepEqual((await call('/popular-cities')).body.map(({ outline }) => outline), ['Mborders', 'Mborders', null]);
  assert.deepEqual(saved(), [{ city_id: 'c1', path: 'Mborders' }, { city_id: 'c2', path: 'Mborders' }]);
  // Borders that cannot be drawn leave the list working and are not tried again.
  globalThis.undrawable = true;
  cities = cities.slice(0, 1);
  assert.equal((await call('/popular-cities')).body[0].outline, null);
  assert.equal(saved().at(-1).path, '');
  const before = log.length;
  cities = [{ ...row, city_id: 'c1', outline: '' }];
  await call('/popular-cities');
  assert.equal(log.length, before + 1);
  assert.equal((await call('/cities/%E0%A4%A')).status, 400);
  assert.equal((await call('/other')).status, 404);
  failing = true;
  const failed = await call('/countries');
  assert.equal(failed.status, 503);
  assert.doesNotMatch(JSON.stringify(failed.body), /secret/);
});

test('subscription status: an overdue paid plan is checked with Stripe, and an outage opens nothing', async () => {
  const old = '2026-01-01T00:00:00Z', future = '2099-01-01T00:00:00Z';
  const row = { id: 'a', plan_name: 'premium', starts_at: old, ends_at: old, status: 'active', payment_id: 'SUB_sub_1', cancel_at: null };
  let rows = [row];
  const fixture = globalThis.statusFixture = { db: queryLog(() => ({ data: rows, error: null })).db, synced: [], fail: false };
  const call = await loadHandler('get-subscription-status', {
    security: 'export const requireUser=async()=>({user:{id:"u"},db:globalThis.statusFixture.db});export const getDistrictDataClient=()=>({});',
    stripe: 'export const stripeClient=()=>({});',
    subscriptionSync: `export const syncDependencies=()=>({});export const syncNow=async(_,id)=>{
      const f=globalThis.statusFixture;if(f.fail)throw new Error('down');f.synced.push(id);f.onSync();};`,
  });
  fixture.onSync = () => { rows = [{ ...row, ends_at: future }]; };
  const renewed = (await call('', {})).body;
  assert.deepEqual(fixture.synced, ['sub_1']);
  assert.equal(renewed.expiresAt, future);

  rows = [row];
  fixture.fail = true;
  const outage = await call('', {});
  assert.equal(outage.status, 200);
  assert.notEqual(outage.body.expiresAt, future);

  fixture.fail = false;
  fixture.synced = [];
  rows = [{ ...row, ends_at: future }];
  await call('', {});
  assert.deepEqual(fixture.synced, [], 'a current plan costs no Stripe request');
});
