import { invokeAdminApi } from '@/features/admin/core/api/adminApiClient';
import { ScraperRule } from '../types';

export const adminScraperApi = {
    getRules: () => invokeAdminApi<ScraperRule[]>('admin-scraper-manage', { action: 'getRules' }),
    insertRule: (payload: Record<string, unknown>) => invokeAdminApi('admin-scraper-manage', { action: 'insertRule', payload }),
    updateRule: (id: string | number, payload: Record<string, unknown>) => invokeAdminApi('admin-scraper-manage', { action: 'updateRule', payload: { ...payload, id } }),
    deleteRule: (id: string | number) => invokeAdminApi('admin-scraper-manage', { action: 'deleteRule', payload: { id } }),
};