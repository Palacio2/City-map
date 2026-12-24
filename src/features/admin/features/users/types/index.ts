import type { PlanName } from '@shared/planRules';
import type { Permission, UserRole } from '@shared/permissions';
import type { AdminUser } from '@/features/admin/core/types/admin.types';

export interface UserRow {
    id: string;
    email: string;
    plan: PlanName;
    role: UserRole;
    cities?: string[];
    allowed_tabs?: Permission[];
    created_at: string;
    gift?: { plan: PlanName; ends_at: string } | null;
    /** A deletion was started but not finished: the account cannot pay until it is finished or called off. */
    deletion_pending?: boolean;
    [key: string]: unknown;
}

export interface CityData {
    id: string;
    name: string;
    countryName?: string;
    [key: string]: unknown;
}

/** The account a modal acts on: only its identity is needed. */
export type SelectedAccount = Pick<AdminUser, 'id' | 'email'> & Pick<UserRow, 'gift'>;

export type UserFilterId = 'all' | UserRole | 'realtor' | 'premium';
export type UserCounts = Record<UserFilterId, number>;

export interface PromoCode {
    id: string;
    code: string;
    times_redeemed?: number;
    coupon?: { percent_off?: number; duration?: string };
}

export interface PromoCodesPage {
    codes: PromoCode[];
    nextCursor: string | null;
}

export interface AdminUsersAPI {
    manageFinance: (action: string, payload?: Record<string, unknown>) => Promise<{ codes?: { id: string; code: string; [key: string]: unknown }[] } | Record<string, unknown>>;
}
