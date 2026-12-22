import BaseModal from '@/features/admin/core/ui/BaseModal';
import { Button } from '@/features/admin/core/ui/Button';
import { Input, FormGroup } from '@/features/admin/core/ui/Input';
import type { useTranslationsManager } from '../hooks/useTranslationsManager';

const LANGUAGES = [
    { name: 'uk', flag: '🇺🇦' },
    { name: 'pl', flag: '🇵🇱' },
    { name: 'en', flag: '🇬🇧' },
] as const;

export default function TranslationFormModal({ logic }: { logic: ReturnType<typeof useTranslationsManager> }) {
    const { t } = logic;
    const placeholders = {
        uk: t('admin_translations.modal.uk_placeholder'),
        pl: t('admin_translations.modal.pl_placeholder'),
        en: t('admin_translations.modal.en_placeholder'),
    };

    const modalActions = (
        <>
            <Button variant="cancel" size="sm" onClick={() => logic.setIsModalOpen(false)} disabled={logic.isLoading}>
                {t('common.cancel')}
            </Button>
            <Button type="submit" form="translationForm" variant="primary" size="sm" disabled={logic.isLoading}>
                {logic.isLoading ? t('common.saving') : t('common.save')}
            </Button>
        </>
    );

    return (
        <BaseModal isOpen={logic.isModalOpen} onClose={() => logic.setIsModalOpen(false)} title={logic.isEditing ? t('admin_translations.modal.title_edit') : t('admin_translations.modal.title_add')} maxWidth="560px" actions={modalActions}>
            <form id="translationForm" onSubmit={logic.handleSubmit} className="flex flex-col gap-4">
                <FormGroup label={t('admin_translations.modal.key_label')} className="mb-0">
                    <Input 
                        required 
                        type="text" 
                        name="translation_key" 
                        value={logic.formData.translation_key} 
                        onChange={logic.handleInputChange} 
                        disabled={logic.isEditing} 
                        className="font-mono text-xs font-bold" 
                        placeholder="e.g. common.buttons.save" 
                    />
                </FormGroup>

                <div className="flex flex-col gap-3 mt-1">
                    {LANGUAGES.map(({ name, flag }) => (
                        <div key={name} className="relative group">
                            <div className="absolute left-3 top-3 flex items-center justify-center w-6 h-6 rounded-md bg-surface border border-border shadow-2xs select-none">
                                {flag}
                            </div>
                            <textarea
                                required
                                name={name}
                                value={logic.formData[name]}
                                onChange={logic.handleInputChange}
                                className="w-full pl-12 pr-4 py-3 bg-main/40 dark:bg-main/60 border border-border rounded-xl text-xs text-textMain focus:bg-surface focus:border-primary focus:ring-2 focus:ring-primary/15 outline-hidden transition-all min-h-[70px] shadow-2xs hover:border-primary/50 resize-y"
                                placeholder={placeholders[name]}
                            />
                        </div>
                    ))}
                </div>
            </form>
        </BaseModal>
    );
}
