import { useMemo } from 'react';
import { FaUserShield } from 'react-icons/fa';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/features/admin/core/ui/Badge';
import type { Column } from '@/features/admin/core/ui/DataTable';
import type { AuditLogItem } from '@/features/admin/core/types/ui.types';
import { formatLogDate } from '@/features/admin/core/utils/formatDate';
import { formatDetails, getActionVariant } from '../utils';

export const useAuditLogsColumns = (adminName: (id: string) => string) => {
    const { t, i18n } = useTranslation('db');

    return useMemo<Column<AuditLogItem>[]>(() => [
        {
            header: t('admin_audit.tab.col_admin'),
            render: (log) => {
                const actor = log.actor_id ?? log.admin_id;
                const name = actor ? adminName(actor) : t('admin_audit.tab.system');
                return (
                    <div className="flex items-center gap-1.5 text-textMain text-xs font-medium">
                        <FaUserShield className="text-textMuted text-[10px]" />
                        <span className="truncate max-w-[200px]" title={name}>{name}</span>
                    </div>
                );
            }
        },
        {
            header: t('admin_audit.tab.col_action'),
            render: (log) => {
                const action = log.action || 'UNKNOWN';
                return <Badge variant={getActionVariant(action)}>{action}</Badge>;
            }
        },
        {
            header: t('admin_audit.tab.col_target'),
            render: (log) => (
                <span className="font-mono text-xs text-textMain uppercase tracking-wide bg-main border border-border px-1.5 py-0.5 rounded-sm">
                    {log.target_table || 'system'}
                </span>
            )
        },
        {
            header: t('admin_audit.tab.col_details'),
            render: (log) => (
                <span className="text-xs font-normal text-textMuted max-w-md truncate block" title={formatDetails(log, t)}>
                    {formatDetails(log, t)}
                </span>
            )
        },
        {
            header: t('admin_audit.tab.col_date'),
            render: (log) => (
                <span className="text-textMuted font-mono text-[11px] whitespace-nowrap">
                    {formatLogDate(log.created_at, i18n.language)}
                </span>
            )
        }
    ], [t, adminName, i18n.language]);
};
