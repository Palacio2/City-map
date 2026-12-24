import { useMemo, useState } from 'react';
import { FaExclamationTriangle, FaFilter } from 'react-icons/fa';
import { useTranslation } from 'react-i18next';
import DataTable from '@/features/admin/core/ui/DataTable';
import { useActionGuard } from '@/features/admin/core/hooks/useActionGuard';
import { useDistrictColumns } from '../hooks/useDistrictColumns';
import type { DashboardStats } from '../types';
import { combineDistricts } from '../utils/districts';

/** Districts that need attention: with missing data or not updated for a long time. */
export function AttentionDistricts({ stats }: { stats: DashboardStats }) {
    const { t } = useTranslation('db');
    const { canDo } = useActionGuard();
    const [filterType, setFilterType] = useState<'all' | 'issues' | 'outdated'>('all');
    const columns = useDistrictColumns(canDo('manual'));

    const combinedDistricts = useMemo(() => combineDistricts(stats), [stats]);
    const filteredDistricts = useMemo(() => {
        if (filterType === 'issues') return combinedDistricts.filter(d => d.isProblematic);
        if (filterType === 'outdated') return combinedDistricts.filter(d => d.isOutdated);
        return combinedDistricts;
    }, [combinedDistricts, filterType]);

    return (
        <div className="min-w-0 bg-surface rounded-2xl sm:rounded-3xl border border-border shadow-2xs overflow-hidden flex flex-col">
            <div className="px-4 sm:px-5 py-3.5 border-b border-border bg-main/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                    <FaExclamationTriangle className="text-amber-500 text-sm" />
                    <h3 className="m-0 text-textMain text-xs sm:text-sm font-bold tracking-tight">
                        {t('admin_dashboard.tab.attention_title')} ({combinedDistricts.length})
                    </h3>
                </div>
                
                {/* Фільтри */}
                <div className="flex items-center gap-1.5 bg-surface p-1 rounded-xl border border-border">
                    <FaFilter className="text-textMuted text-[10px] ml-1.5" />
                    <button
                        type="button"
                        onClick={() => setFilterType('all')}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${filterType === 'all' ? 'bg-primary text-onAccent shadow-2xs' : 'text-textMuted hover:text-textMain'}`}
                    >
                        {t('common.all')}
                    </button>
                    <button
                        type="button"
                        onClick={() => setFilterType('issues')}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${filterType === 'issues' ? 'bg-primary text-onAccent shadow-2xs' : 'text-textMuted hover:text-textMain'}`}
                    >
                        {t('admin_dashboard.tab.issues_filter')}
                    </button>
                    <button
                        type="button"
                        onClick={() => setFilterType('outdated')}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${filterType === 'outdated' ? 'bg-primary text-onAccent shadow-2xs' : 'text-textMuted hover:text-textMain'}`}
                    >
                        {t('admin_dashboard.tab.outdated_filter')}
                    </button>
                </div>
            </div>

            {filteredDistricts.length === 0 ? (
                <div className="p-12 text-center text-textMuted font-medium text-xs flex flex-col items-center gap-2 flex-1 justify-center min-h-[220px]">
                    <span className="text-2xl">🎉</span>
                    <span className="font-bold text-textMain">
                        {t('admin_dashboard.tab.all_fresh')}
                    </span>
                </div>
            ) : (
                <div className="p-3 sm:p-4 flex flex-col gap-3">
                    <div className="max-h-[500px] overflow-y-auto custom-scrollbar rounded-2xl border border-border shadow-xs">
                        <DataTable
                            columns={columns}
                            data={filteredDistricts}
                            emptyMessage={t('admin_dashboard.tab.empty_problems')}
                        />
                    </div>
                </div>
            )}
        </div>
    );
}
