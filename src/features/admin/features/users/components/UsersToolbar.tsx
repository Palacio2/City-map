import { useTranslation } from 'react-i18next';
import { FilterTabs } from '@/features/admin/core/ui/FilterTabs';
import { RefreshButton } from '@/features/admin/core/ui/RefreshButton';
import { SearchInput } from '@/features/admin/core/ui/SearchInput';
import type { UserCounts } from '../types';

interface UsersToolbarProps {
    counts: UserCounts;
    filterTab: string;
    searchTerm: string;
    loading: boolean;
    onFilterChange: (tab: string) => void;
    onSearchChange: (term: string) => void;
    onRefresh: () => void;
}

export default function UsersToolbar({ counts, filterTab, searchTerm, loading, onFilterChange, onSearchChange, onRefresh }: UsersToolbarProps) {
    const { t } = useTranslation('db');

    // Розділені вкладки фільтрації з лічильниками
    const filterTabs = [
        { id: 'all', label: t('admin_users.tab.filter_all'), count: counts.all },
        { id: 'super_admin', label: t('admin_users.tab.filter_super'), count: counts.super_admin },
        { id: 'admin', label: t('admin_users.tab.filter_admins'), count: counts.admin },
        { id: 'user', label: t('admin_users.tab.filter_users'), count: counts.user },
        { id: 'realtor', label: t('admin_users.tab.filter_realtor'), count: counts.realtor },
        { id: 'premium', label: t('admin_users.tab.filter_premium'), count: counts.premium }
    ];

    return (
        <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
                <SearchInput
                    value={searchTerm}
                    onChange={e => onSearchChange(e.target.value)}
                    placeholder={t('admin_users.tab.search_placeholder')}
                    className="md:max-w-sm"
                />
                <RefreshButton onClick={onRefresh} loading={loading} />
            </div>
            <FilterTabs options={filterTabs} value={filterTab} onChange={onFilterChange} />
        </div>
    );
}
