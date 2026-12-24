import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';
let handler, permission, denied, writes, reads, dbError, filters;
const actor = 'verified-actor';
globalThis.logsFixture = { verify: async () => {
  if (denied) throw new Error('Unauthorized');
  return { user: { id: actor, email: 'actor@example.invalid' }, role: 'admin', allowedTabs: permission ? ['audit', 'ai', 'ai.toggle'] : [],
    supabaseAdmin: { rpc: async (name, args) => { writes.push([name, args]); return { error: dbError }; }, from: () => {
      const q = { select: () => q, order: () => q, limit: () => q, gte: (...args) => { filters.push(['gte', ...args]); return q; },
        lt: (...args) => { filters.push(['lt', ...args]); return q; }, or: value => { filters.push(['or', value]); return q; },
        insert: async row => { writes.push(row); return { error: dbError }; },
        then: resolve => { reads++; resolve({ data: [], error: dbError }); } };
      return q;
    } },
  };
} };
globalThis.Deno = { serve: value => { handler = value; } };
const bundle = await build({ entryPoints: ['supabase/functions/admin-logs-manage/index.ts'], bundle: true, write: false, format: 'esm', platform: 'node',
  plugins: [{ name: 'fixture', setup(b) {
    b.onResolve({ filter: /\/auth\.ts$/ }, () => ({ path: 'auth', namespace: 'fixture' }));
    b.onLoad({ filter: /.*/, namespace: 'fixture' }, () => ({ contents: 'export const corsHeaders={};export const verifyAdminUser=globalThis.logsFixture.verify;' }));
  } }],
});
await import('data:text/javascript;base64,' + Buffer.from(bundle.outputFiles[0].text).toString('base64'));
beforeEach(() => { permission = true; denied = false; writes = []; reads = 0; dbError = null; filters = []; });
const request = body => handler(new Request('https://fixture.invalid', { method: 'POST', body: JSON.stringify(body) }));
test('denied sessions and missing log permissions cannot read or write', async () => {
  denied = true;
  assert.notEqual((await request({ action: 'insert_auth_log' })).status, 200);
  denied = false; permission = false;
  for (const action of ['get_audit_logs','get_ai_logs','insert_ai_log']) assert.equal((await request({ action })).status, 403);
  assert.equal(reads + writes.length, 0);
});
test('the browser cannot write its own audit records', async () => {
  assert.equal((await request({ action: 'insert_client_event', log: { action: 'update_role' } })).status, 400);
  assert.equal(writes.length, 0);
});
test('the log continues after the last shown record within the chosen day', async () => {
  const id = '11111111-1111-4111-8111-111111111111';
  const response = await request({ action: 'get_audit_logs', from: '2026-12-23T23:00:00.000Z', to: '2026-12-24T23:00:00.000Z',
    before: { created_at: '2026-12-24T10:00:00.123456+00:00', id } });
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('cache-control'), 'private, no-store');
  assert.deepEqual(filters, [['gte', 'created_at', '2026-12-23T23:00:00.000Z'], ['lt', 'created_at', '2026-12-24T23:00:00.000Z'],
    ['or', `created_at.lt."2026-12-24T10:00:00.123456+00:00",and(created_at.eq."2026-12-24T10:00:00.123456+00:00",id.lt.${id})`]]);
  for (const before of [{ created_at: '2026-12-24T10:00:00Z', id: `${id},action.eq.x` }, { created_at: '2026",id.gt.0', id }, 'text']) {
    assert.equal((await request({ action: 'get_audit_logs', before })).status, 400);
  }
});
test('AI switch is stored as the system state read by gemini-chat, other entries stay client events', async () => {
  for (const [system_action, expected] of [
    ['disabled_ai', ['set_ai_enabled', { p_actor: actor, p_enabled: false }]], ['enabled_ai', ['set_ai_enabled', { p_actor: actor, p_enabled: true }]],
    ['note', [{ log_type: 'client_event', system_action: 'note', user_id: actor, user_email: 'actor@example.invalid' }]],
  ]) {
    writes = [];
    const response = await request({ action: 'insert_ai_log', log: { log_type: 'system', system_action, user_id: 'victim' } });
    assert.equal(response.status, 200);
    assert.deepEqual(writes, [expected]);
  }
});
test('log reads are bounded and database errors never become successful writes', async () => {
  assert.equal((await request({ action: 'get_audit_logs', limit: 501 })).status, 400);
  assert.equal((await request({ action: 'get_audit_logs', from: 'invalid' })).status, 400);
  assert.equal(reads, 0);
  dbError = new Error('private SQL detail');
  const response = await request({ action: 'insert_auth_log' });
  assert.equal(response.status, 503);
  assert.doesNotMatch(await response.text(), /private SQL detail/);
});
