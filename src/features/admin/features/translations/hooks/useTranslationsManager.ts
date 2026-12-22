import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { adminQueryKeys } from '@/features/admin/core/api/adminQueryKeys';
import { useModals } from '@/features/admin/core/context/ModalContext';
import { useActionLogger } from '@/features/admin/core/hooks/useActionLogger';
import { adminTranslationsApi } from '../api/adminTranslationsApi';
import type { TranslationData } from '../types';
import { auditTranslations } from '../utils/translationAudit';

const TRANSLATIONS_KEY = ['admin', 'translations'];
const NO_TRANSLATIONS: TranslationData[] = [];
const initialForm = { translation_key: '', uk: '', pl: '', en: '' };

export function useTranslationsManager() {
    const { t } = useTranslation('db');
    const { showAlert, showConfirm } = useModals();
    const { withLogging } = useActionLogger();
    const queryClient = useQueryClient();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [isAuditModalOpen, setIsAuditModalOpen] = useState(false);
    const [auditResults, setAuditResults] = useState<{ missingInDb: string[], unusedInCode: string[] }>({ missingInDb: [], unusedInCode: [] });

    const [formData, setFormData] = useState(initialForm);
    const [isEditing, setIsEditing] = useState(false);

    const { data: translations = NO_TRANSLATIONS, isFetching, isLoadingError, error: loadError } = useQuery({
        queryKey: TRANSLATIONS_KEY,
        queryFn: adminTranslationsApi.getAll,
        staleTime: 0
    });

    useEffect(() => {
        if (!loadError) return;
        console.error("Error loading translations:", loadError);
        showAlert(t('common.error'), t('admin_translations.load_error'), 'error');
    }, [loadError, showAlert, t]);

    // The admin interface reads the same rows under its own key.
    const refreshTranslations = () => {
        for (const queryKey of [TRANSLATIONS_KEY, adminQueryKeys.translations]) {
            void queryClient.invalidateQueries({ queryKey });
        }
    };

    const runAudit = () => {
        setAuditResults(auditTranslations(translations.map(tr => tr.translation_key)));
        setIsAuditModalOpen(true);
    };

    const handleDeleteUnused = () => {
        if (auditResults.unusedInCode.length === 0) return;
        showConfirm(
            t('admin_translations.audit.title'),
            t('admin_translations.audit.confirm_delete_all', { count: auditResults.unusedInCode.length }),
            async () => {
                try {
                    await adminTranslationsApi.deleteMany(auditResults.unusedInCode);
                    showAlert(t('common.success'), t('admin_translations.tab.delete_unused_success', { count: auditResults.unusedInCode.length }), 'success');
                    setIsAuditModalOpen(false);
                    refreshTranslations();
                } catch (error: unknown) {
                    const msg = error instanceof Error ? error.message : 'Error';
                    showAlert(t('common.error'), msg, 'error');
                }
            },
            { confirmVariant: 'danger' }
        );
    };

    const handleQuickAdd = (key: string) => {
        setFormData({ ...initialForm, translation_key: key });
        setIsEditing(false);
        setIsAuditModalOpen(false);
        setIsModalOpen(true);
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleEdit = (item: typeof initialForm) => {
        setFormData(item);
        setIsEditing(true);
        setIsModalOpen(true);
    };

    const handleAddNew = () => {
        setFormData(initialForm);
        setIsEditing(false);
        setIsModalOpen(true);
    };

    const handleDelete = (key: string) => {
        showConfirm(
            t('common.confirm_delete_title'),
            t('common.confirm_delete'),
            async () => {
                try {
                    await withLogging('delete_translation', () => adminTranslationsApi.delete(key), { key });
                    refreshTranslations();
                    showAlert(t('common.success'), t('admin_translations.key_deleted'), 'success');
                } catch (error: unknown) {
                    const msg = error instanceof Error ? error.message : 'Error';
                    showAlert(t('common.error'), msg, 'error');
                }
            },
            { confirmVariant: 'danger' }
        );
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            if (isEditing) {
                const payload = { uk: formData.uk, pl: formData.pl, en: formData.en };
                await withLogging('update_translation', () => adminTranslationsApi.update(formData.translation_key, payload), { key: formData.translation_key, payload });
            } else {
                await withLogging('insert_translation', () => adminTranslationsApi.insert(formData), { formData });
            }
            setIsModalOpen(false);
            refreshTranslations();
            showAlert(t('common.success'), t('common.save_success'), 'success');
        } catch (error: unknown) {
            const msg = error instanceof Error ? error.message : 'Error';
            showAlert(t('common.error'), msg, 'error');
        } finally {
            setIsSaving(false);
        }
    };

    return {
        t,
        translations,
        isLoading: isFetching || isSaving,
        isLoadError: isLoadingError,
        isModalOpen,
        setIsModalOpen,
        isAuditModalOpen,
        setIsAuditModalOpen,
        auditResults,
        formData,
        isEditing,
        runAudit,
        handleDeleteUnused,
        handleQuickAdd,
        handleInputChange,
        handleEdit,
        handleAddNew,
        handleDelete,
        handleSubmit,
    };
}
