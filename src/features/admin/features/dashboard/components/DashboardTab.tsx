import {
    FaCity,
    FaMap,
    FaMapMarkedAlt,
    FaCheckCircle,
    FaExclamationCircle,
    FaChartBar
} from 'react-icons/fa';
import { useTranslation } from 'react-i18next';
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
            <div className="py-20 text-xs text-textMuted font-mono font-bold flex flex-col items-center justify-center gap-3 bg-surface rounded-2xl sm:rounded-3xl border border-border shadow-2xs">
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
        <div className="flex flex-col gap-4 sm:gap-6 w-full pb-8 flex-1 h-full animate-fadeIn">
            <div className="bg-surface p-4 sm:p-5 rounded-2xl sm:rounded-3xl border border-border shadow-2xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 bg-primary/10 text-primary rounded-xl border border-primary/20 flex items-center justify-center text-lg shadow-2xs shrink-0">
                        <FaChartBar />
                    </div>
                    <div>
                        <h2 className="m-0 text-base sm:text-lg font-bold text-textMain tracking-tight">
                            {t('admin_dashboard.tab.title')}
                        </h2>
                        <p className="m-0 text-textMuted text-xs mt-0.5 font-medium">
                            {t('admin_dashboard.tab.subtitle')}
                        </p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4 w-full">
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
                    variant="purple"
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
