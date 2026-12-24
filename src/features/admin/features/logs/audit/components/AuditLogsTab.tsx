import { FaHistory, FaSyncAlt } from 'react-icons/fa';
import DataTable from '@/features/admin/core/ui/DataTable';
import { Button } from '@/features/admin/core/ui/Button';
import { useTranslation } from 'react-i18next';
import { useAuditLogs } from '../hooks/useAuditLogs';
import { useAuditLogsColumns } from '../hooks/useAuditLogsColumns';

export default function AuditLogsTab() {
    const { t } = useTranslation('db');
    const { logs, loading, isError, adminName, fetchLogs, selectedDate, setSelectedDate, hasMore, loadMore, loadingMore } = useAuditLogs();

    const columns = useAuditLogsColumns(adminName);

    if (loading && logs.length === 0) {
        return (
            <div className="py-16 text-xs text-textMuted flex flex-col items-center gap-2 bg-surface rounded-xl border border-border">
                <div className="w-6 h-6 border-2 border-border border-t-primary rounded-full animate-spin" />
                <div>{t('admin_audit.tab.loading')}</div>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-5 w-full">

            <div className="bg-surface p-4 rounded-xl border border-border shadow-subtle flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 bg-main text-warning rounded-lg border border-border flex items-center justify-center text-sm">
                        <FaHistory />
                    </div>
                    <div>
                        <h2 className="m-0 text-base font-semibold text-textMain tracking-tight">
                            {t('admin_audit.tab.title')}
                        </h2>
                        <p className="m-0 text-textMuted text-xs mt-0.5">
                            {t('admin_audit.tab.subtitle')} ({logs.length}{hasMore ? '+' : ''})
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <input
                        type="date"
                        value={selectedDate}
                        onChange={(e) => setSelectedDate(e.target.value)}
                        className="px-3 py-1.5 rounded-lg border border-border bg-main text-textMain text-xs font-medium focus:border-primary focus:outline-hidden"
                        title={t('admin_audit.tab.filter_date')}
                    />
                    <Button variant="cancel" size="sm" onClick={() => fetchLogs()} disabled={loading}>
                        <FaSyncAlt className={`text-xs ${loading ? 'animate-spin' : ''}`} />
                        <span>{t('admin_audit.tab.refresh')}</span>
                    </Button>
                </div>
            </div>


            <div className="bg-surface rounded-xl border border-border shadow-subtle overflow-hidden">
                <DataTable
                    columns={columns}
                    data={logs}
                    pageSize={Infinity}
                    emptyMessage={isError ? t('common.error') : t('admin_audit.tab.empty')}
                />
            </div>
            {hasMore && (
                <Button variant="cancel" size="sm" className="self-center" onClick={() => loadMore()} disabled={loadingMore}>
                    {t('admin_audit.tab.load_more')}
                </Button>
            )}
        </div>
    );
}
