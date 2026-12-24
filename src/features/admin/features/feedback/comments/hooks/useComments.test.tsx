import type { ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useComments } from './useComments';

const mocks = vi.hoisted(() => ({ fetchAllComments: vi.fn(), getUsers: vi.fn(), getDistricts: vi.fn(), admin: { role: 'super_admin', cities: [] as string[] } }));
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key }) }));
vi.mock('../api/adminCommentsApi', () => ({ adminCommentsApi: { getComments: mocks.fetchAllComments, hideComment: vi.fn(), deleteComment: vi.fn() } }));
vi.mock('@/features/admin/core/api/adminGeoApi', () => ({ adminGeoApi: { getCitiesList: async () => ({ cities: [] }), getDistricts: mocks.getDistricts } }));
vi.mock('@/features/admin/features/users/api/adminUsersAPI', () => ({ adminUsersAPI: { getUsers: mocks.getUsers } }));
vi.mock('@/features/admin/core/context/useAdmin', () => ({ useAdmin: () => ({ currentAdmin: mocks.admin }) }));
vi.mock('@/features/admin/core/context/useModals', () => ({ useModals: () => ({ showConfirm: vi.fn(), showAlert: vi.fn() }) }));
vi.mock('@/features/admin/core/hooks/useActionLogger', () => ({ useActionLogger: () => ({ withLogging: vi.fn() }) }));

const comments = [
    { id: 'c1', district_id: 'd1', districts: { city_id: 'kyiv' } },
    { id: 'c2', district_id: 'd2', districts: { city_id: 'lviv' } },
];
const renderComments = () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    return renderHook(() => useComments(), {
        wrapper: ({ children }: { children: ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>,
    }).result;
};
const ids = (result: ReturnType<typeof renderComments>) => result.current.comments.map(c => c.id);

describe('useComments', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        mocks.admin = { role: 'super_admin', cities: [] };
        mocks.fetchAllComments.mockResolvedValue(comments);
        mocks.getUsers.mockResolvedValue([]);
        mocks.getDistricts.mockResolvedValue([]);
    });
    afterEach(cleanup);

    it('shows comments even when the users list is unavailable', async () => {
        vi.spyOn(console, 'error').mockImplementation(() => {});
        mocks.getUsers.mockRejectedValue(new Error('forbidden'));
        const result = renderComments();
        await waitFor(() => expect(ids(result)).toEqual(['c1', 'c2']));
        expect(result.current.isError).toBe(false);
    });

    it('filters by city even when the city has no loaded districts', async () => {
        const result = renderComments();
        await waitFor(() => expect(ids(result)).toHaveLength(2));
        act(() => result.current.setSelectedCity('lviv'));
        expect(ids(result)).toEqual(['c2']);
        act(() => result.current.setSelectedCity('odesa'));
        expect(ids(result)).toEqual([]);
    });

    it('clears the selected district when the city changes', async () => {
        const result = renderComments();
        await waitFor(() => expect(ids(result)).toHaveLength(2));
        act(() => { result.current.setSelectedCity('kyiv'); });
        act(() => { result.current.setSelectedDistrict('d1'); });
        act(() => { result.current.setSelectedCity('lviv'); });
        expect(result.current.selectedDistrict).toBe('');
        expect(ids(result)).toEqual(['c2']);
    });

    it('limits a moderator to the assigned cities', async () => {
        mocks.admin = { role: 'moderator', cities: ['kyiv'] };
        const result = renderComments();
        await waitFor(() => expect(ids(result)).toEqual(['c1']));
    });

    it('reports a failed request instead of an empty list', async () => {
        mocks.fetchAllComments.mockRejectedValue(new Error('offline'));
        const result = renderComments();
        await waitFor(() => expect(result.current.isError).toBe(true));
    });
});
