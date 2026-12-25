import { useMemo } from 'react';
import { FaInfoCircle, FaExclamationTriangle, FaCheckCircle, FaTimesCircle, FaPowerOff, FaTrash } from 'react-icons/fa';
import { useTranslation } from 'react-i18next';
import { formatDay } from '@/features/admin/core/utils/formatDate';
import { Badge } from '@/features/admin/core/ui/Badge';
import type { Column } from '@/features/admin/core/ui/DataTable';
import { useActionGuard } from '@/features/admin/core/hooks/useActionGuard';
import type { NotificationItem } from '@/features/admin/core/types/ui.types';

const getBadgeVariant = (type: string) => {
    if (type === 'success') return 'success';
    if (type === 'warning') return 'warning';
    if (type === 'error') return 'danger';
    return 'primary';
};

const getTypeIcon = (type: string) => {
    if (type === 'success') return FaCheckCircle;
    if (type === 'warning') return FaExclamationTriangle;
    if (type === 'error') return FaTimesCircle;
    return FaInfoCircle;
};

export const useNotificationsColumns = (
    toggleStatus: (id: string, currentStatus: boolean) => void,
    deleteNotification: (id: string) => void
) => {
    const { t, i18n } = useTranslation('db');
    const { canDo } = useActionGuard();

    return useMemo<Column<NotificationItem>[]>(() => [
        {
            header: t('admin_notifications.tab.col_status'),
            render: (n) => (
                <button
                    onClick={() => toggleStatus(n.id, n.is_active)}
                    disabled={!canDo('notifications.send')}
                    className={`px-2.5 py-1 rounded-xl text-sm font-bold inline-flex items-center gap-1.5 transition-colors border shadow-2xs ${
                        n.is_active
                            ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20 hover:bg-emerald-500/20'
                            : 'bg-surface text-textMuted border-border hover:text-textMain'
                    } ${!canDo('notifications.send') ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                >
                    <FaPowerOff className="text-sm" />
                    <span>{n.is_active ? t('admin_notifications.tab.active') : t('admin_notifications.tab.inactive')}</span>
                </button>
            )
        },
        {
            header: t('admin_notifications.tab.col_type'),
            render: (n) => (
                <Badge variant={getBadgeVariant(n.type)} icon={getTypeIcon(n.type)}>
                    {t(`admin_notifications.types.${n.type}`, n.type)}
                </Badge>
            )
        },
        {
            header: t('admin_notifications.tab.col_message'), wide: true,
            render: (n) => (
                <span className="text-sm font-semibold text-textMain max-w-xl block leading-relaxed">
                    {n.message}
                </span>
            )
        },
        {
            header: t('admin_notifications.tab.col_created'),
            render: (n) => (
                <span className="text-textMuted tabular-nums font-bold text-sm whitespace-nowrap">
                    {formatDay(n.created_at, i18n.language)}
                </span>
            )
        },
        {
            header: '',
            render: (n) => (
                <div className="flex justify-end">
                    {canDo('notifications.send') && (
                        <button
                            onClick={() => deleteNotification(n.id)}
                            className="w-9 h-9 inline-flex items-center justify-center shrink-0 text-textMuted hover:text-rose-600 hover:bg-rose-500/10 rounded-xl transition-colors cursor-pointer"
                            title={t('admin_notifications.tab.delete_title')}
                        >
                            <FaTrash className="text-sm" />
                        </button>
                    )}
                </div>
            )
        }
    ], [t, i18n.language, toggleStatus, deleteNotification, canDo]);
};
