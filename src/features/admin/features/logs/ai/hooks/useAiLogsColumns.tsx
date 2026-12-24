import { useMemo } from 'react';
import { FaRobot, FaTools, FaUser } from 'react-icons/fa';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/features/admin/core/ui/Badge';
import type { Column } from '@/features/admin/core/ui/DataTable';
import type { AiLogItem } from '@/features/admin/core/types/ui.types';
import { formatLogDate } from '@/features/admin/core/utils/formatDate';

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
            header: t('admin_ai.tab.col_type'),
            render: (log) => log.log_type === 'system'
                ? <Badge variant="danger" icon={FaTools}>{t('admin_ai.tab.type_system')}</Badge>
                : <Badge variant="success" icon={FaRobot}>{t('admin_ai.tab.type_chat')}</Badge>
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
            render: (log) => log.log_type === 'system' ? (
                <Badge variant={log.system_action === 'enabled_ai' ? "success" : "danger"}>
                    {log.system_action === 'enabled_ai' ? t('admin_ai.tab.ai_enabled') : t('admin_ai.tab.ai_disabled')}
                </Badge>
            ) : (
                <div className="max-w-xl flex flex-col gap-1.5 py-1">
                    {log.prompt && (
                        <div className="bg-main px-3 py-2 rounded-lg border border-border text-textMain text-xs leading-relaxed font-normal">
                            <span className="text-[10px] text-textMuted uppercase font-mono block mb-0.5">{t('admin_ai.tab.prompt')}:</span>
                            {log.prompt}
                        </div>
                    )}
                    {log.response && (
                        <div className="bg-surface border border-border px-3 py-2 rounded-lg text-textMuted text-xs leading-relaxed">
                            <span className="text-[10px] text-primary uppercase font-mono block mb-0.5">{t('admin_ai.tab.response')}:</span>
                            {log.response.length > 180 ? `${log.response.substring(0, 180)}...` : log.response}
                        </div>
                    )}
                </div>
            )
        }
    ], [t, i18n.language]);
};
