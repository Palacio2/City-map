import { useTranslation } from 'react-i18next';
import { FaSyncAlt } from 'react-icons/fa';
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
        <div className="flex flex-col lg:flex-row justify-between items-stretch lg:items-center gap-3 bg-surface p-2.5 sm:p-3 rounded-2xl border border-border shadow-2xs">
            {/* Окремі сегментовані фільтри */}
            <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none shrink-0 touch-pan-x">
                {filterTabs.map(tab => {
                    const isActive = filterTab === tab.id;
                    return (
                        <button
                            key={tab.id}
                            type="button"
                            aria-pressed={isActive}
                            onClick={() => onFilterChange(tab.id)}
                            className={`px-4 py-2 rounded-xl text-[13px] font-semibold whitespace-nowrap transition-all duration-200 cursor-pointer flex items-center justify-center gap-1.5 border ${
                                isActive
                                    ? 'bg-primary border-primary text-onAccent shadow-md shadow-primary/20'
                                    : 'bg-transparent border-transparent text-textMuted hover:text-textMain hover:bg-surface hover:border-border'
                            }`}
                        >
                            <span>{tab.label}</span>
                            <span className={`font-mono text-[11px] px-1.5 rounded-full ${
                                isActive ? 'bg-white/20 text-onAccent' : 'bg-black/5 dark:bg-white/10 text-textMuted'
                            }`}>
                                {tab.count}
                            </span>
                        </button>
                    );
                })}
            </div>

            {/* Пошук та кнопка оновлення */}
            <div className="flex items-center gap-2 w-full lg:w-auto">
                <SearchInput
                    value={searchTerm}
                    onChange={e => onSearchChange(e.target.value)}
                    placeholder={t('admin_users.tab.search_placeholder')}
                    className="w-full sm:w-72"
                />
                <button 
                    type="button"
                    onClick={() => onRefresh()} 
                    disabled={loading}
                    className="p-2.5 text-textMuted hover:text-textMain bg-main/50 hover:bg-hover border border-border rounded-xl transition-colors shadow-2xs cursor-pointer shrink-0 disabled:opacity-40"
                    title={t('common.refresh')}
                >
                    <FaSyncAlt className={`text-xs ${loading ? 'animate-spin text-primary' : ''}`} />
                </button>
            </div>
        </div>
    );
}
