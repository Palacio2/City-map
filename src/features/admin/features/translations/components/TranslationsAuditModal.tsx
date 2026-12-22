import { FaExclamationTriangle, FaPlus, FaTrash } from 'react-icons/fa';
import BaseModal from '@/features/admin/core/ui/BaseModal';
import { Button } from '@/features/admin/core/ui/Button';
import type { useTranslationsManager } from '../hooks/useTranslationsManager';

interface TranslationsAuditModalProps {
    logic: ReturnType<typeof useTranslationsManager>;
    canDelete: boolean;
}

export default function TranslationsAuditModal({ logic, canDelete }: TranslationsAuditModalProps) {
    const { t } = logic;

    return (
        <BaseModal isOpen={logic.isAuditModalOpen} onClose={() => logic.setIsAuditModalOpen(false)} title={t('admin_translations.audit.title')} maxWidth="600px">
            <div className="flex flex-col gap-6">
                {/* Missing Translations */}
                <div className="bg-rose-500/5 border border-rose-500/10 rounded-2xl p-4 flex flex-col gap-3">
                    <h3 className="text-xs font-bold text-rose-600 flex items-center gap-2 m-0 uppercase tracking-wider">
                        <div className="w-6 h-6 rounded-full bg-rose-500/20 flex items-center justify-center">
                            <FaExclamationTriangle />
                        </div>
                        {t('admin_translations.audit.missing_title')}
                    </h3>
                    <div className="flex flex-col gap-2 max-h-48 overflow-y-auto pr-1 scrollbar-thin">
                        {logic.auditResults.missingInDb.length > 0 ? logic.auditResults.missingInDb.map(key => (
                            <div key={key} className="flex justify-between items-center p-2.5 bg-surface border border-rose-500/20 rounded-xl shadow-2xs hover:border-rose-500/40 transition-colors">
                                <code className="text-xs text-rose-600 font-mono font-bold break-all pr-2">{key}</code>
                                <Button size="sm" variant="success" onClick={() => logic.handleQuickAdd(key)} className="shrink-0 h-7 text-[10px]">
                                    <FaPlus className="text-[10px]" /> {t('admin_translations.audit.add_btn')}
                                </Button>
                            </div>
                        )) : <p className="text-textMuted text-xs italic m-0 font-medium">{t('admin_translations.audit.missing_empty')}</p>}
                    </div>
                </div>

                {/* Unused Translations */}
                <div className="bg-amber-500/5 border border-amber-500/10 rounded-2xl p-4 flex flex-col gap-3">
                    <div className="flex justify-between items-center">
                        <h3 className="text-xs font-bold text-amber-600 flex items-center gap-2 m-0 uppercase tracking-wider">
                            <div className="w-6 h-6 rounded-full bg-amber-500/20 flex items-center justify-center">
                                <FaTrash className="text-[10px]" />
                            </div>
                            {t('admin_translations.audit.unused_title')}
                        </h3>
                        {logic.auditResults.unusedInCode.length > 0 && canDelete && (
                            <Button
                                size="sm"
                                variant="danger"
                                onClick={logic.handleDeleteUnused}
                                disabled={logic.isLoading}
                                className="h-7 text-[10px]"
                            >
                                <FaTrash className="text-[10px]" /> {t('admin_translations.audit.delete_unused_btn', { count: logic.auditResults.unusedInCode.length })}
                            </Button>
                        )}
                    </div>
                    <div className="flex flex-col gap-2 max-h-48 overflow-y-auto pr-1 scrollbar-thin">
                        {logic.auditResults.unusedInCode.length > 0 ? logic.auditResults.unusedInCode.map(key => (
                            <div key={key} className="flex justify-between items-center p-2.5 bg-surface border border-amber-500/20 rounded-xl shadow-2xs">
                                <code className="text-xs text-amber-600 font-mono font-bold break-all">{key}</code>
                            </div>
                        )) : <p className="text-textMuted text-xs italic m-0 font-medium">{t('admin_translations.audit.unused_empty')}</p>}
                    </div>
                </div>
            </div>
        </BaseModal>
    );
}
