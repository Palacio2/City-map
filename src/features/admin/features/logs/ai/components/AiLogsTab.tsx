import { FaRobot, FaPowerOff } from 'react-icons/fa';
import { useTranslation } from 'react-i18next';
import { PageHeader } from '@/features/admin/core/ui/PageHeader';
import { RefreshButton } from '@/features/admin/core/ui/RefreshButton';
import DataTable from '@/features/admin/core/ui/DataTable';
import { Button } from '@/features/admin/core/ui/Button';
import { Badge } from '@/features/admin/core/ui/Badge';
import { useActionGuard } from '@/features/admin/core/hooks/useActionGuard';
import { useAiLogs } from '../hooks/useAiLogs';
import { useAiLogsColumns } from '../hooks/useAiLogsColumns';

export default function AiLogsTab() {
    const { t } = useTranslation('db');
    const { canDo } = useActionGuard();
    const canManageAi = canDo('ai.toggle');
    const { aiEnabled, logs, loading, isError, saving, toggleAi, fetchData } = useAiLogs(canManageAi);

    const columns = useAiLogsColumns();

    if (loading && logs.length === 0) {
        return (
            <div className="py-16 text-xs text-textMuted flex flex-col items-center gap-2 bg-surface rounded-xl border border-border">
                <div className="w-6 h-6 border-2 border-border border-t-primary rounded-full animate-spin" />
                <div>{t('admin_ai.tab.loading_logs')}</div>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-4 sm:gap-5 w-full">
            <PageHeader
                icon={FaRobot}
                title={t('admin_ai.tab.global_status')}
                subtitle={t('admin_ai.tab.global_desc')}
                badge={!isError && (
                    <Badge variant={aiEnabled ? 'success' : 'danger'}>
                        {aiEnabled ? t('admin_ai.tab.status_active') : t('admin_ai.tab.status_disabled')}
                    </Badge>
                )}
                actions={canManageAi && (
                    <Button variant={aiEnabled ? 'danger' : 'primary'} onClick={toggleAi} disabled={saving || isError}>
                        <FaPowerOff className="text-xs" />
                        <span>
                            {saving ? t('admin_ai.tab.processing') : (aiEnabled ? t('admin_ai.tab.turn_off') : t('admin_ai.tab.turn_on'))}
                        </span>
                    </Button>
                )}
            />

            <div className="bg-surface rounded-2xl border border-border shadow-2xs overflow-hidden">
                <div className="px-4 py-3 border-b border-border flex justify-between items-center gap-3">
                    <h3 className="m-0 text-base font-bold text-textMain">{t('admin_ai.tab.history_title')}</h3>

                    <RefreshButton onClick={() => fetchData()} />
                </div>

                <DataTable
                    columns={columns}
                    data={logs}
                    emptyMessage={isError ? t('common.error') : t('admin_ai.tab.empty_history')}
                />
            </div>
        </div>
    );
}
