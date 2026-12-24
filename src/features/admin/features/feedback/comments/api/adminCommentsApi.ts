import { invokeAdminApi } from '@/features/admin/core/api/adminApiClient';
import type { AdminComment } from '../types';

const ENDPOINT = 'admin-comments-manage';

export const adminCommentsApi = {
    getComments: async (): Promise<AdminComment[]> =>
        await invokeAdminApi<AdminComment[] | null>(ENDPOINT, { action: 'getComments' }) ?? [],
    hideComment: (id: string, isHidden: boolean) =>
        invokeAdminApi(ENDPOINT, { action: 'hideComment', payload: { id, isHidden } }),
    deleteComment: (id: string) =>
        invokeAdminApi(ENDPOINT, { action: 'deleteComment', payload: { id } }),
};
