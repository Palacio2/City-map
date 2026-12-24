import { useTranslation } from 'react-i18next';
import { FaSave, FaTimes, FaEye, FaEyeSlash } from 'react-icons/fa';
import { Button } from '@/features/admin/core/ui/Button';
import { useActionGuard } from '@/features/admin/core/hooks/useActionGuard';

interface EditorHeaderProps {
    cityName?: string;
    districtName: string;
    isPublished: boolean;
    loading: boolean;
    /** Shown while something is not saved. */
    notice: string | null;
    onDiscard: () => void;
    onPublishToggle: (isPublished: boolean) => void;
    onCancel: () => void;
    onSave: () => void;
}

export default function EditorHeader({ cityName, districtName, isPublished, loading, notice, onDiscard, onPublishToggle, onCancel, onSave }: EditorHeaderProps) {
    const { t } = useTranslation('db');
    const { canDo } = useActionGuard();

    return (
        <div className="bg-surface p-4 sm:p-5 rounded-2xl border border-[#d6ccbf] dark:border-[#4a3f37] shadow-xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sticky top-0 z-20 backdrop-blur-md">
            <div>
                <div className="flex items-center gap-2 mb-1">
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-primary bg-primary-subtle px-2 py-0.5 rounded-md border border-primary/20">
                        {cityName}
                    </span>
                    {!isPublished && (
                        <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-rose-600 bg-rose-500/10 px-2 py-0.5 rounded-md border border-rose-500/20">
                            {t('admin_manual.editor.hidden')}
                        </span>
                    )}
                </div>
                <h2 className="m-0 text-base sm:text-lg font-bold text-textMain tracking-tight">
                    {districtName}
                </h2>
                {notice && (
                    <p role="status" className="m-0 mt-1 text-xs font-semibold text-amber-600 dark:text-amber-400">
                        {notice}{' '}
                        <button type="button" onClick={onDiscard} disabled={loading} className="underline cursor-pointer disabled:opacity-50">
                            {t('admin_manual.editor.discard')}
                        </button>
                    </p>
                )}
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto">
                {canDo('manual.save') && (
                    <>
                        <Button
                            variant={isPublished ? "cancel" : "primary"}
                            size="sm"
                            onClick={() => onPublishToggle(!isPublished)}
                            disabled={loading}
                        >
                            {isPublished ? <><FaEyeSlash /> {t('admin_manual.editor.hide_btn')}</> : <><FaEye /> {t('admin_manual.editor.publish_btn')}</>}
                        </Button>
                        <Button variant="cancel" size="sm" onClick={onCancel} disabled={loading}>
                            <FaTimes /> {t('admin_manual.editor.cancel_btn')}
                        </Button>
                        <Button variant="success" size="sm" onClick={onSave} disabled={loading}>
                            <FaSave /> {loading ? '...' : t('admin_manual.editor.save_btn')}
                        </Button>
                    </>
                )}
            </div>
        </div>
    );
}
