import { useTranslation } from 'react-i18next';
import { FaSyncAlt } from 'react-icons/fa';

interface RefreshButtonProps {
    onClick: () => void;
    loading?: boolean;
    disabled?: boolean;
}

export function RefreshButton({ onClick, loading = false, disabled = loading }: RefreshButtonProps) {
    const { t } = useTranslation('db');
    return (
        <button
            type="button"
            onClick={onClick}
            disabled={disabled}
            title={t('common.refresh')}
            aria-label={t('common.refresh')}
            className="w-10 h-10 inline-flex items-center justify-center shrink-0 bg-surface border border-border text-textMuted hover:text-textMain hover:bg-hover rounded-xl transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-default"
        >
            <FaSyncAlt className={`text-sm ${loading ? 'animate-spin text-primary' : ''}`} />
        </button>
    );
}
