import { useMemo } from 'react';
import { FaUser } from 'react-icons/fa';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/features/admin/core/ui/Badge';
import type { Column } from '@/features/admin/core/ui/DataTable';
import type { AiLogItem } from '@/features/admin/core/types/ui.types';
import { formatLogDate } from '@/features/admin/core/utils/formatDate';

/** The table holds only switching the assistant on and off; conversations are not recorded. */
export const useAiLogsColumns = () => {
    const { t, i18n } = useTranslation('db');

    return useMemo<Column<AiLogItem>[]>(() => [
        {
            header: t('admin_ai.tab.col_time'),
            render: (log) => (
                <span className="whitespace-nowrap text-textMuted text-[11px] font-mono">
                    {formatLogDate(log.created_at, i18n.language)}
                </span>
            )
        },
        {
            header: t('admin_ai.tab.col_user'),
            render: (log) => (
                <div className="flex items-center gap-1.5 text-textMain text-xs font-medium">
                    <FaUser className="text-textMuted text-[10px]" />
                    <span className="truncate max-w-[180px]" title={log.user_email || ''}>
                        {log.user_email || t('admin_ai.tab.unknown_user')}
                    </span>
                </div>
            )
        },
        {
            header: t('admin_ai.tab.col_details'),
            render: (log) => (
                <Badge variant={log.system_action === 'enabled_ai' ? 'success' : 'danger'}>
                    {log.system_action === 'enabled_ai' ? t('admin_ai.tab.ai_enabled') : t('admin_ai.tab.ai_disabled')}
                </Badge>
            )
        }
    ], [t, i18n.language]);
};
