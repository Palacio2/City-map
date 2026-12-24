import { beforeEach, expect, it, vi } from 'vitest';
import { takeSessionExpired } from './authStorage';
import { callEdge, edgeRes, isTooManyRequests } from './edgeClient';

const { invoke, auth } = vi.hoisted(() => ({ invoke: vi.fn(), auth: { getSession: vi.fn(), refreshSession: vi.fn(), signOut: vi.fn() } }));
vi.mock('./supabaseClient', () => ({ supabase: { functions: { invoke }, auth } }));
beforeEach(() => {
  vi.resetAllMocks();
  auth.getSession.mockResolvedValue({ data: { session: { access_token: 'old' } } });
});
const refuse = (body: string, status: number) => invoke.mockResolvedValue({ data: null,
  error: Object.assign(new Error('Edge Function returned a non-2xx status code'), { context: new Response(body, { status }) }) });

it('keeps the reason and the status of a refusal', async () => {
  refuse('{"error":"Too many contact requests"}', 429);
  const error = await callEdge('submit-contact-form', { body: {} }).catch(reason => reason);
  expect(error).toMatchObject({ message: 'Too many contact requests', status: 429, reason: 'Too many contact requests' });
  expect(isTooManyRequests(error)).toBe(true);
});
it('survives a gateway page instead of JSON', async () => {
  refuse('<html>Bad gateway</html>', 502);
  await expect(callEdge('get-districts')).rejects.toMatchObject({ status: 502, reason: null, message: 'Edge Function returned a non-2xx status code' });
});
it('unwraps the data envelope only when asked', async () => {
  invoke.mockResolvedValue({ data: { data: [1] }, error: null });
  expect(await edgeRes('admin')).toEqual([1]);
  expect(await callEdge('admin')).toEqual({ data: [1] });
});
it('repeats the request once with a renewed session', async () => {
  refuse('{"error":"Unauthorized"}', 401);
  invoke.mockResolvedValueOnce(await invoke()).mockResolvedValueOnce({ data: { ok: true }, error: null });
  auth.refreshSession.mockResolvedValue({ data: { session: {} }, error: null });
  expect(await callEdge('get-districts')).toEqual({ ok: true });
  expect(auth.signOut).not.toHaveBeenCalled();
});
it('leaves a session that was ended elsewhere', async () => {
  refuse('{"error":"Unauthorized"}', 401);
  auth.refreshSession.mockResolvedValue({ data: { session: null }, error: new Error('Session not found') });
  await expect(callEdge('get-districts')).rejects.toMatchObject({ status: 401 });
  expect(invoke).toHaveBeenCalledTimes(1);
  expect(auth.signOut).toHaveBeenCalledWith({ scope: 'local' });
  expect([takeSessionExpired(), takeSessionExpired()]).toEqual([true, false]);
});
