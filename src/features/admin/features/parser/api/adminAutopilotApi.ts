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

/** A photo the robot found in Wikipedia; it is not on the site until an admin confirms it. */
export interface PhotoToCheck {
    district_id: string;
    district: string;
    city: string;
    url: string;
    title: string;
    author: string;
    license: string;
    license_url: string | null;
    source_url: string;
}

export interface AutopilotOverview {
    enabled: boolean;
    canSwitch: boolean;
    waiting: number;
    running: string | null;
    failed: { name: string; error: string | null }[];
    cities: CityToCheck[];
    photos: number;
}

export const adminAutopilotApi = {
    overview: () => invokeAdminApi<AutopilotOverview>('admin-autopilot', { action: 'overview' }),
    verify: (cityId: string) => invokeAdminApi('admin-autopilot', { action: 'verify', cityId }),
    photos: () => invokeAdminApi<PhotoToCheck[]>('admin-autopilot', { action: 'photos' }),
    decidePhotos: ({ districtIds, approve }: { districtIds: string[]; approve: boolean }) =>
        invokeAdminApi('admin-autopilot', { action: approve ? 'approve_photos' : 'reject_photos', districtIds }),
    setEnabled: (enabled: boolean) => invokeAdminApi('admin-autopilot', { action: 'set_enabled', enabled }),
};
