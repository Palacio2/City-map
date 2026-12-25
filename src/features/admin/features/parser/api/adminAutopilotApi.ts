import { invokeAdminApi } from '@/features/admin/core/api/adminApiClient';

export interface AutopilotProblem {
    code: string;
    hide: boolean;
    district?: string;
    details?: Record<string, number>;
}

export interface CityToCheck {
    id: string;
    name: string;
    country_id: string;
    data_state: 'collected' | 'suspicious';
    problems: AutopilotProblem[];
}

export interface AutopilotOverview {
    enabled: boolean;
    canSwitch: boolean;
    waiting: number;
    running: string | null;
    failed: { name: string; error: string | null }[];
    cities: CityToCheck[];
}

export const adminAutopilotApi = {
    overview: () => invokeAdminApi<AutopilotOverview>('admin-autopilot', { action: 'overview' }),
    verify: (cityId: string) => invokeAdminApi('admin-autopilot', { action: 'verify', cityId }),
    setEnabled: (enabled: boolean) => invokeAdminApi('admin-autopilot', { action: 'set_enabled', enabled }),
};
