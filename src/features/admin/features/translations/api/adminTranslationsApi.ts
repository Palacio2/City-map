import { invokeAdminApi } from '@/features/admin/core/api/adminApiClient';
import { requestLocal } from '@/shared/api/httpClient';
import type { TranslationData } from '../types';

// The server deletes at most 999 keys per request and ignores the rest.
const DELETE_BATCH = 999;

export const adminTranslationsApi = {
    getAll: () => invokeAdminApi<TranslationData[]>('admin-translations-manage', { action: 'get_all' }),
    insert: (payload: Record<string, unknown>) => invokeAdminApi('admin-translations-manage', { action: 'insert', payload }),
    update: (key: string, updates: { uk: string; pl: string; en: string }) => invokeAdminApi('admin-translations-manage', { action: 'update', payload: { key, updates } }),
    delete: (key: string) => invokeAdminApi('admin-translations-manage', { action: 'delete', payload: { key } }),
    deleteMany: async (keys: string[]) => {
        for (let i = 0; i < keys.length; i += DELETE_BATCH) {
            await invokeAdminApi('admin-translations-manage', { action: 'delete_many', payload: { keys: keys.slice(i, i + DELETE_BATCH) } });
        }
    },
    deploy: () => requestLocal('/geo/deploy', 'POST'),
};
