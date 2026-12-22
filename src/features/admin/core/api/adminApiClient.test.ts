import { beforeEach, describe, expect, it, vi } from 'vitest';
import { invokeAdminApi } from './adminApiClient';

const invoke = vi.hoisted(() => vi.fn());
vi.mock('@/shared/api/supabaseClient', () => ({ supabase: { functions: { invoke } } }));

const httpError = (body: BodyInit) => Object.assign(new Error('Edge Function returned a non-2xx status code'), {
    context: new Response(body, { status: 400 }),
});

describe('invokeAdminApi', () => {
    beforeEach(() => vi.clearAllMocks());

    it('reports the reason sent by the server instead of the generic SDK message', async () => {
        invoke.mockResolvedValue({ data: null, error: httpError(JSON.stringify({ error: 'Missing comment id' })) });
        await expect(invokeAdminApi('fn', {})).rejects.toThrow('Missing comment id');
    });

    it('falls back to the SDK message when the body is not JSON', async () => {
        invoke.mockResolvedValue({ data: null, error: httpError('<html>') });
        await expect(invokeAdminApi('fn', {})).rejects.toThrow('Edge Function returned a non-2xx status code');
    });

    it('unwraps data and rejects an error sent with status 200', async () => {
        invoke.mockResolvedValueOnce({ data: { data: [1] }, error: null });
        await expect(invokeAdminApi('fn', {})).resolves.toEqual([1]);
        invoke.mockResolvedValueOnce({ data: { error: 'Denied' }, error: null });
        await expect(invokeAdminApi('fn', {})).rejects.toThrow('Denied');
    });
});
