import { useMemo } from 'react';
import type { TFunction } from 'i18next';
import { FaUserShield } from 'react-icons/fa';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/features/admin/core/ui/Badge';
import type { Column } from '@/features/admin/core/ui/DataTable';
import type { AuditLogItem } from '@/features/admin/core/types/ui.types';
import { formatLogDate } from '../../utils/formatLogDate';

const getActionVariant = (action: string) => {
    if (action.includes('UPDATE')) return 'warning';
    if (action.includes('DELETE') || action.includes('REMOVE')) return 'danger';
    if (action.includes('GRANT') || action.includes('CREATE')) return 'success';
    return 'primary';
};

const formatDetails = (newData: Record<string, unknown> | string | null | undefined, t: TFunction<'db'>) => {
    if (!newData) return '-';
    if (typeof newData === 'string') return newData;
    try {
        if (newData.value && Array.isArray(newData.value)) {
            return t('admin_audit.tab.assigned_items', { count: newData.value.length, defaultValue: `Призначено елементів: ${newData.value.length}` });
        }
        if (newData.plan) {
            return t('admin_audit.tab.plan_details', { plan: newData.plan, days: newData.days, defaultValue: `План: ${newData.plan} (${newData.days} дн.)` });
        }
        if (newData.code) {
            return t('admin_audit.tab.code_details', { code: newData.code, discount: newData.percent_off, defaultValue: `Промокод: ${newData.code} (${newData.percent_off}%)` });
        }
        if (newData.role) {
            return t('admin_audit.tab.role_details', { role: newData.role, defaultValue: `Роль: ${newData.role}` });
        }
        return typeof newData === 'object' ? JSON.stringify(newData) : String(newData);
    } catch {
        return String(newData);
    }
};

export const useAuditLogsColumns = (adminMap: Record<string, string>) => {
    const { t, i18n } = useTranslation('db');

    return useMemo<Column<AuditLogItem>[]>(() => [
        {
            header: t('admin_audit.tab.col_admin'),
            render: (log) => (
                <div className="flex items-center gap-1.5 text-textMain text-xs font-medium">
                    <FaUserShield className="text-textMuted text-[10px]" />
                    <span className="truncate max-w-[200px]" title={log.admin_id ? (adminMap[log.admin_id] || log.admin_id) : t('admin_audit.tab.system')}>
                        {log.admin_id ? (adminMap[log.admin_id] || log.admin_id) : t('admin_audit.tab.system')}
                    </span>
                </div>
            )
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
                <span className="text-xs font-normal text-textMuted max-w-md truncate block" title={formatDetails(log.new_data, t)}>
                    {formatDetails(log.new_data, t)}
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
    ], [t, adminMap, i18n.language]);
};
