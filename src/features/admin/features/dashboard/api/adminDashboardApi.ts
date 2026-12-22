import { invokeAdminApi } from '@/features/admin/core/api/adminApiClient';
import { DashboardStatsResponse } from '../types';

export const adminDashboardApi = {
    getStats: (days: number = 7): Promise<DashboardStatsResponse> => invokeAdminApi('admin-dashboard-stats', { days }),
};
