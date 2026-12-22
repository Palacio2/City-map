import type { ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { useAuditLogs } from './useAuditLogs';

const mocks = vi.hoisted(() => ({ canDo: vi.fn(), getUsers: vi.fn(), getAuditLogs: vi.fn() }));
vi.mock('@/features/admin/core/hooks/useActionGuard', () => ({ useActionGuard: () => ({ canDo: mocks.canDo }) }));
vi.mock('@/features/admin/features/users/api/adminUsersAPI', () => ({ adminUsersAPI: { getUsers: mocks.getUsers } }));
vi.mock('../../api/adminLogsApi', () => ({ adminLogsApi: { getAuditLogs: mocks.getAuditLogs } }));

const renderAudit = () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    return renderHook(() => useAuditLogs(), {
        wrapper: ({ children }: { children: ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>,
    });
};

beforeEach(() => {
    vi.clearAllMocks();
    mocks.canDo.mockReturnValue(true);
    mocks.getUsers.mockResolvedValue([{ id: 'admin-123456', email: 'admin@test.com' }]);
    mocks.getAuditLogs.mockResolvedValue([{ id: '1', admin_id: 'admin-123456' }]);
});
afterEach(cleanup);

it('shows the email of the admin who made the change', async () => {
    const { result } = renderAudit();
    await waitFor(() => expect(result.current.adminMap).toEqual({ 'admin-123456': 'admin@test.com' }));
});

it('does not request users without permission and shows a shortened id', async () => {
    mocks.canDo.mockReturnValue(false);
    const { result } = renderAudit();
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.adminMap).toEqual({ 'admin-123456': 'admin-12...' });
    expect(mocks.getUsers).not.toHaveBeenCalled();
});

it('reports a failed request instead of an empty history', async () => {
    mocks.getAuditLogs.mockRejectedValue(new Error('offline'));
    const { result } = renderAudit();
    await waitFor(() => expect(result.current.isError).toBe(true));
});
