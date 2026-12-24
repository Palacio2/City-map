import type { ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { EdgeError } from '@/shared/api/edgeClient';
import { AdminProvider } from './AdminProvider';
import { useAdmin } from './useAdmin';

const sdk = vi.hoisted(() => ({ getSession: vi.fn(), signOut: vi.fn(), getAal: vi.fn(), getAdminProfile: vi.fn() }));
vi.mock('@/shared/api/supabaseClient', () => ({
    supabase: { auth: { signOut: sdk.signOut, mfa: { getAuthenticatorAssuranceLevel: sdk.getAal } } },
}));
vi.mock('@/shared/api/adminAuthApi', () => ({ adminAuthApi: { getSession: sdk.getSession, getAdminProfile: sdk.getAdminProfile } }));

let client: QueryClient;
const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}><AdminProvider>{children}</AdminProvider></QueryClientProvider>
);
const renderAdmin = async () => {
    const hook = renderHook(() => useAdmin(), { wrapper });
    await waitFor(() => expect(hook.result.current.loadingAdmin).toBe(false));
    return hook.result;
};
const signedInAs = (role: string) => sdk.getSession.mockResolvedValue({
    data: { session: { user: { id: 'u1', email: 'a@b.c', app_metadata: { role } } } }, error: null,
});

describe('AdminProvider', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        sessionStorage.clear();
        client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
        signedInAs('admin');
        sdk.getAal.mockResolvedValue({ data: { currentLevel: 'aal2', nextLevel: 'aal2' }, error: null });
        sdk.getAdminProfile.mockResolvedValue({ role: 'admin', assigned_cities: ['c1'], allowed_tabs: ['ai'] });
        sdk.signOut.mockResolvedValue({ error: null });
    });
    afterEach(() => { cleanup(); client.clear(); });

    it('gives access to an MFA-verified admin', async () => {
        const result = await renderAdmin();
        expect(result.current.currentAdmin).toEqual({ id: 'u1', email: 'a@b.c', role: 'admin', cities: ['c1'], allowed_tabs: ['ai'] });
    });

    it('denies an admin without an enrolled second factor', async () => {
        sdk.getAal.mockResolvedValue({ data: { currentLevel: 'aal1', nextLevel: 'aal1' }, error: null });
        expect((await renderAdmin()).current.currentAdmin).toBeNull();
    });

    it('denies access when the assurance level cannot be checked', async () => {
        sdk.getAal.mockResolvedValue({ data: null, error: new Error('offline') });
        expect((await renderAdmin()).current.currentAdmin).toBeFalsy();
    });

    it('denies a regular user, also when a stale token still claims the admin role', async () => {
        sdk.getAdminProfile.mockResolvedValue({ role: 'user', assigned_cities: null, allowed_tabs: null });
        expect((await renderAdmin()).current.currentAdmin).toBeNull();
    });

    it('does not invent reduced permissions when the profile request fails', async () => {
        sdk.getAdminProfile.mockRejectedValue(new Error('timeout'));
        expect((await renderAdmin()).current.currentAdmin).toBeFalsy();
    });

    it('signs out this device when the global sign-out fails', async () => {
        sdk.signOut.mockResolvedValueOnce({ error: new Error('offline') });
        const result = await renderAdmin();
        await act(async () => { await result.current.adminLogout(); });
        expect(sdk.signOut).toHaveBeenLastCalledWith({ scope: 'local' });
        await waitFor(() => expect(result.current.currentAdmin).toBeNull());
    });

    it('reads the rights again after a refused request, but does not repeat a refused profile request', async () => {
        const result = await renderAdmin();
        const refusal = new EdgeError('Forbidden', 403, 'Forbidden');
        sdk.getAdminProfile.mockResolvedValue({ role: 'admin', assigned_cities: ['c1'], allowed_tabs: [] });
        await act(async () => { await client.fetchQuery({ queryKey: ['x'], queryFn: () => Promise.reject(refusal) }).catch(() => undefined); });
        await waitFor(() => expect(result.current.currentAdmin?.allowed_tabs).toEqual([]));
        sdk.getAdminProfile.mockRejectedValue(refusal);
        act(() => { result.current.adminLogin(); });
        await act(() => new Promise<void>(resolve => { setTimeout(resolve, 50); }));
        expect(sdk.getAdminProfile).toHaveBeenCalledTimes(3);
    });

    it('ignores a profile request that finishes after logout', async () => {
        const result = await renderAdmin();
        let finish!: (value: unknown) => void;
        sdk.getAdminProfile.mockReturnValueOnce(new Promise(resolve => { finish = resolve; }));
        act(() => { result.current.adminLogin(); });
        await waitFor(() => expect(sdk.getAdminProfile).toHaveBeenCalledTimes(2));
        await act(async () => { await result.current.adminLogout(); });
        await act(async () => { finish({ role: 'admin', assigned_cities: [], allowed_tabs: [] }); });
        await act(() => new Promise<void>(resolve => { setTimeout(resolve, 20); }));
        expect(result.current.currentAdmin).toBeNull();
        expect(client.getQueryData(['adminProfile'])).toBeNull();
    });
});
