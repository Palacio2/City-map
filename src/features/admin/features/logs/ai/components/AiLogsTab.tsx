import { useState, useMemo } from 'react';
import { FaRobot, FaPowerOff, FaSyncAlt } from 'react-icons/fa';
import { useTranslation } from 'react-i18next';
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
    const [activeFilter, setActiveFilter] = useState<'all' | 'system' | 'chat'>('all');
    const { aiEnabled, logs, loading, isError, saving, toggleAi, fetchData } = useAiLogs(canManageAi);

    const filteredLogs = useMemo(() => {
        if (activeFilter === 'all') return logs;
        return logs.filter((log) => log.log_type === activeFilter);
    }, [logs, activeFilter]);

    const columns = useAiLogsColumns();

    const getFilterClass = (filterName: 'all' | 'system' | 'chat') => 
        `px-2.5 py-1 rounded-sm text-xs font-medium transition-colors ${
            activeFilter === filterName 
                ? 'bg-primary text-onAccent shadow-subtle' 
                : 'text-textMuted hover:text-textMain'
        }`;

    if (loading && logs.length === 0) {
        return (
            <div className="py-16 text-xs text-textMuted flex flex-col items-center gap-2 bg-surface rounded-xl border border-border">
                <div className="w-6 h-6 border-2 border-border border-t-primary rounded-full animate-spin" />
                <div>{t('admin_ai.tab.loading_logs')}</div>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-5 w-full">
            
            <div className="bg-surface p-4 rounded-xl border border-border shadow-subtle flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 bg-main text-primary rounded-lg border border-border flex items-center justify-center text-sm">
                        <FaRobot />
                    </div>
                    <div>
                        <div className="flex items-center gap-2">
                            <h2 className="m-0 text-base font-semibold text-textMain tracking-tight">
                                {t('admin_ai.tab.global_status')}
                            </h2>
                            {!isError && (
                                <Badge variant={aiEnabled ? 'success' : 'danger'}>
                                    {aiEnabled ? t('admin_ai.tab.status_active') : t('admin_ai.tab.status_disabled')}
                                </Badge>
                            )}
                        </div>
                        <p className="m-0 text-textMuted text-xs mt-0.5">
                            {t('admin_ai.tab.global_desc')}
                        </p>
                    </div>
                </div>

                {canManageAi && (
                    <Button
                        variant={aiEnabled ? 'danger' : 'primary'}
                        size="sm"
                        onClick={toggleAi}
                        disabled={saving || isError}
                    >
                        <FaPowerOff className="text-xs" />
                        <span>
                            {saving ? t('admin_ai.tab.processing') : (aiEnabled ? t('admin_ai.tab.turn_off') : t('admin_ai.tab.turn_on'))}
                        </span>
                    </Button>
                )}
            </div>

            
            <div className="bg-surface rounded-xl border border-border shadow-subtle overflow-hidden flex flex-col">
                <div className="p-3 border-b border-border bg-main/40 flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3">
                    <div className="flex gap-1 bg-surface p-1 rounded-lg border border-border">
                        <button className={getFilterClass('all')} onClick={() => setActiveFilter('all')}>
                            {t('admin_ai.tab.filter_all')}
                        </button>
                        <button className={getFilterClass('system')} onClick={() => setActiveFilter('system')}>
                            {t('admin_ai.tab.filter_system')}
                        </button>
                        <button className={getFilterClass('chat')} onClick={() => setActiveFilter('chat')}>
                            {t('admin_ai.tab.filter_chat')}
                        </button>
                    </div>

                    <button
                        onClick={() => fetchData()}
                        className="p-2 text-textMuted hover:text-textMain bg-surface border border-border rounded-lg transition-colors flex items-center justify-center gap-1 text-xs"
                        title={t('common.refresh')}
                    >
                        <FaSyncAlt className="text-xs" />
                    </button>
                </div>

                <DataTable
                    columns={columns}
                    data={filteredLogs}
                    emptyMessage={isError ? t('common.error') : t('admin_ai.tab.empty_history')}
                />
            </div>
        </div>
    );
}
