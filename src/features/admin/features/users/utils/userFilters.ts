import type { UserCounts, UserFilterId, UserRow } from '../types';

const PLAN_NAMES = {
    realtor: ['realtor', 'ріелтор'],
    premium: ['premium', 'преміум'],
};

const hasPlan = (user: UserRow, plan: keyof typeof PLAN_NAMES) => PLAN_NAMES[plan].includes(user.plan?.toLowerCase());

const FILTERS: Record<UserFilterId, (user: UserRow) => boolean> = {
    all: () => true,
    super_admin: user => user.role === 'super_admin',
    admin: user => user.role === 'admin',
    user: user => user.role === 'user',
    realtor: user => hasPlan(user, 'realtor'),
    premium: user => hasPlan(user, 'premium'),
};

const isFilterId = (value: string): value is UserFilterId => Object.hasOwn(FILTERS, value);

export function countUsers(users: UserRow[]): UserCounts {
    const count = (id: UserFilterId) => users.filter(FILTERS[id]).length;
    return {
        all: users.length,
        super_admin: count('super_admin'),
        admin: count('admin'),
        user: count('user'),
        realtor: count('realtor'),
        premium: count('premium'),
    };
}

/** Applies the search and the active tab, newest accounts first. An unknown tab shows everyone. */
export function filterUsers(users: UserRow[], searchTerm: string, filterTab: string): UserRow[] {
    const term = searchTerm.toLowerCase();
    const matchesTab = FILTERS[isFilterId(filterTab) ? filterTab : 'all'];
    return users
        .filter(user => matchesTab(user)
            && (!term || user.email?.toLowerCase().includes(term) || user.id?.toLowerCase().includes(term)))
        .sort((a, b) => a.created_at < b.created_at ? 1 : a.created_at > b.created_at ? -1 : 0);
}
