import { useCallback, useMemo } from 'react';
import { FaBug, FaLightbulb, FaEnvelope, FaImage, FaExternalLinkAlt, FaExclamationTriangle, FaTrash } from 'react-icons/fa';
import { useTranslation } from 'react-i18next';
import { formatDay, formatTime } from '@/features/admin/core/utils/formatDate';
import { Badge } from '@/features/admin/core/ui/Badge';
import type { Column } from '@/features/admin/core/ui/DataTable';
import { useActionGuard } from '@/features/admin/core/hooks/useActionGuard';
import { CustomSelect, type SelectOption } from '@/shared/ui/CustomSelect';
import type { FeedbackMessage } from '../types';

/** Prevents XSS via javascript: / data: URLs — only allows http(s) */
const safeUrl = (url: string): string => /^https?:\/\//i.test(url) ? url : '#';

export const useFeedbackColumns = (
    handleStatusChange: (id: string, newStatus: string) => void,
    handleDelete: (id: string) => void
) => {
    const { t, i18n } = useTranslation('db');
    const { canDo } = useActionGuard();

    const getTypeConfig = useCallback((type: string) => {
        switch (type) {
            case 'critical': return { icon: FaExclamationTriangle, label: t('admin_feedback.types.critical'), variant: 'danger' };
            case 'data_error': return { icon: FaBug, label: t('admin_feedback.types.data_error'), variant: 'warning' };
            case 'ui_bug': return { icon: FaBug, label: t('admin_feedback.types.ui_bug'), variant: 'purple' };
            case 'suggestion': return { icon: FaLightbulb, label: t('admin_feedback.types.suggestion'), variant: 'success' };
            case 'contact': return { icon: FaEnvelope, label: t('admin_feedback.types.contact'), variant: 'primary' };
            default: return { icon: FaEnvelope, label: type || t('admin_feedback.types.other'), variant: 'default' };
        }
    }, [t]);

    const statusOptions: SelectOption[] = useMemo(() => [
        {
            value: 'new',
            label: t('admin_feedback.status.new'),
            colorClass: 'bg-primary-subtle text-primary border-primary/30 font-bold'
        },
        {
            value: 'in_progress',
            label: t('admin_feedback.status.in_progress'),
            colorClass: 'bg-amber-500/10 text-amber-600 border-amber-500/30 font-bold'
        },
        {
            value: 'resolved',
            label: t('admin_feedback.status.resolved'),
            colorClass: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/30 font-bold'
        }
    ], [t]);

    return useMemo<Column<FeedbackMessage>[]>(() => [
        {
            header: t('admin_feedback.tab.col_date'),
            render: (msg) => (
                <div className="flex flex-col text-sm tabular-nums font-bold text-textMuted whitespace-nowrap">
                    <span>{formatDay(msg.created_at, i18n.language)}</span>
                    <span>{formatTime(msg.created_at, i18n.language)}</span>
                </div>
            )
        },
        {
            header: t('admin_feedback.tab.col_user'),
            render: (msg) => {
                const typeConfig = getTypeConfig(msg.type);
                return (
                    <div className="flex flex-col items-start gap-1">
                        <span className="font-bold text-textMain text-sm truncate max-w-[220px]" title={msg.email || msg.user_email}>
                            {msg.email || msg.user_email || t('admin_feedback.tab.anonymous')}
                        </span>
                        {msg.name && <span className="text-sm text-textMuted font-medium truncate max-w-[220px]">{msg.name}</span>}
                        <Badge variant={typeConfig.variant} icon={typeConfig.icon}>
                            {typeConfig.label}
                        </Badge>
                    </div>
                );
            }
        },
        {
            header: t('admin_feedback.tab.col_message'), wide: true,
            render: (msg) => (
                <div className="max-w-md flex flex-col gap-2">
                    <p className="text-sm text-textMain leading-relaxed m-0 p-2.5 bg-main/50 rounded-xl border border-border whitespace-pre-wrap break-words font-medium">
                        {msg.message}
                    </p>
                    <div className="flex gap-2 flex-wrap items-center">
                        {msg.screenshot_url && (
                            <a href={safeUrl(msg.screenshot_url)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 py-1 px-2.5 bg-primary-subtle text-primary border border-primary/20 rounded-lg text-sm font-bold no-underline hover:underline">
                                <FaImage className="text-sm" /> {t('admin_feedback.tab.screenshot_btn')}
                            </a>
                        )}
                        {msg.page_url && (
                            <a href={safeUrl(msg.page_url)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 py-1 px-2.5 bg-surface border border-border text-textMuted rounded-lg text-sm font-semibold no-underline hover:text-textMain truncate max-w-[150px]" title={msg.page_url}>
                                <FaExternalLinkAlt className="text-sm" /> URL
                            </a>
                        )}
                        {msg.screen_size && (
                            <span className="text-sm tabular-nums font-bold text-textMuted bg-surface border border-border px-2 py-0.5 rounded-md" title={msg.browser_info}>
                                {msg.screen_size}
                            </span>
                        )}
                    </div>
                </div>
            )
        },
        {
            header: t('admin_feedback.tab.col_status'),
            render: (msg) => (
                <div className="w-36">
                    <CustomSelect
                        options={statusOptions}
                        value={msg.status || 'new'}
                        onChange={(newVal) => handleStatusChange(msg.id, newVal as string)}
                        size="sm"
                        disabled={!canDo('feedback.change_status')}
                    />
                </div>
            )
        },
        ...(canDo('feedback.delete') ? [{
            header: '',
            render: (msg: FeedbackMessage) => (
                <div className="flex justify-end">
                    <button
                        className="w-9 h-9 inline-flex items-center justify-center shrink-0 text-textMuted hover:text-rose-600 hover:bg-rose-500/10 rounded-xl transition-colors cursor-pointer"
                        onClick={() => handleDelete(msg.id)}
                        title={t('admin_feedback.tab.delete_title')}
                    >
                        <FaTrash className="text-sm" />
                    </button>
                </div>
            )
        }] : [])
    ], [t, i18n.language, handleStatusChange, handleDelete, canDo, getTypeConfig, statusOptions]);
};
