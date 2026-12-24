import {
    FaCity,
    FaMap,
    FaMapMarkedAlt,
    FaCheckCircle,
    FaExclamationCircle,
    FaChartBar
} from 'react-icons/fa';
import { useTranslation } from 'react-i18next';
import { PageHeader } from '@/features/admin/core/ui/PageHeader';
import MiniStatsChart from '@/features/admin/core/ui/MiniStatsChart';
import { StatCard } from '@/features/admin/core/ui/StatCard';
import { Button } from '@/features/admin/core/ui/Button';
import { Loader } from '@/features/admin/core/ui/Loader';
import { useDashboard } from '../hooks/useDashboard';
import { AttentionDistricts } from './AttentionDistricts';

export default function DashboardTab() {
    const { t } = useTranslation('db');
    const { stats, chartData, loading, reload, chartDays, setChartDays } = useDashboard();

    if (loading) {
        return (
            <div className="py-20 text-xs text-textMuted tabular-nums font-bold flex flex-col items-center justify-center gap-3 bg-surface rounded-2xl sm:rounded-3xl border border-border shadow-2xs">
                <Loader variant="pulse" size="lg" />
                <div>{t('common.loading')}</div>
            </div>
        );
    }

    if (!stats) {
        return (
            <div role="alert" className="p-8 text-rose-600 text-center font-semibold text-xs bg-rose-500/10 rounded-2xl sm:rounded-3xl border border-rose-500/20 flex flex-col items-center gap-2">
                <FaExclamationCircle className="text-xl" />
                <div>{t('common.error')}</div>
                <Button variant="cancel" size="sm" onClick={reload}>{t('common.refresh')}</Button>
            </div>
        );
    }

    const publishedPercentage = stats.totalDistricts > 0
        ? `${Math.round((stats.publishedDistricts / stats.totalDistricts) * 100)}%`
        : '0%';

    return (
        <div className="flex flex-col gap-4 sm:gap-5 w-full animate-fadeIn">
            <PageHeader icon={FaChartBar} title={t('admin_dashboard.tab.title')} subtitle={t('admin_dashboard.tab.subtitle')} />

            <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4 w-full">
                <StatCard
                    title={t('admin_dashboard.tab.stats_countries')}
                    value={stats.totalCountries}
                    icon={FaMap}
                    variant="primary"
                />
                <StatCard
                    title={t('admin_dashboard.tab.stats_cities')}
                    value={stats.totalCities}
                    icon={FaCity}
                    variant="primary"
                />
                <StatCard
                    title={t('admin_dashboard.tab.stats_districts')}
                    value={stats.totalDistricts}
                    icon={FaMapMarkedAlt}
                    variant="primary"
                />
                <StatCard
                    title={t('admin_dashboard.tab.stats_published')}
                    value={stats.publishedDistricts}
                    icon={FaCheckCircle}
                    variant="success"
                    badgeText={publishedPercentage}
                />
            </div>

            {chartData.length > 0 && (
                <div className="w-full">
                    <MiniStatsChart
                        title={t('admin_dashboard.tab.chart_title')}
                        data={chartData}
                        currentFilter={chartDays}
                        onFilterChange={setChartDays}
                    />
                </div>
            )}

            <AttentionDistricts stats={stats} />
        </div>
    );
}
