import { FaHistory } from 'react-icons/fa';
import DataTable from '@/features/admin/core/ui/DataTable';
import { Button } from '@/features/admin/core/ui/Button';
import { Input } from '@/features/admin/core/ui/Input';
import { useTranslation } from 'react-i18next';
import { PageHeader } from '@/features/admin/core/ui/PageHeader';
import { RefreshButton } from '@/features/admin/core/ui/RefreshButton';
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
        <div className="flex flex-col gap-4 sm:gap-5 w-full">
            <PageHeader
                icon={FaHistory}
                title={t('admin_audit.tab.title')}
                subtitle={t('admin_audit.tab.subtitle')}
                count={`${logs.length}${hasMore ? '+' : ''}`}
                actions={
                    <>
                        <Input
                            type="date"
                            value={selectedDate}
                            onChange={(e) => setSelectedDate(e.target.value)}
                            className="!w-auto h-10"
                            title={t('admin_audit.tab.filter_date')}
                            aria-label={t('admin_audit.tab.filter_date')}
                        />
                        <RefreshButton onClick={() => fetchLogs()} loading={loading} />
                    </>
                }
            />

            <div className="bg-surface rounded-2xl border border-border shadow-2xs overflow-hidden">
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
