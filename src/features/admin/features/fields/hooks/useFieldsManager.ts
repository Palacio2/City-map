import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { adminQueryKeys } from '@/features/admin/core/api/adminQueryKeys';
import { useModals } from '@/features/admin/core/context/ModalContext';
import { useActionLogger } from '@/features/admin/core/hooks/useActionLogger';
import type { FieldGroupItem } from '@/features/admin/core/types/schemas.types';
import type { SelectOption } from '@/shared/ui/CustomSelect';
import { adminFieldsApi } from '../api/adminFieldsApi';
import type { FieldFormData, FieldRow } from '../types';
import { initialFieldForm, isValidJson, toFieldForm, toFieldPayload } from '../utils/fieldForm';

const FIELDS_KEY = ['admin', 'fields'];
const NO_FIELDS: FieldRow[] = [];
const NO_GROUPS: FieldGroupItem[] = [];

export function useFieldsManager() {
    const queryClient = useQueryClient();
    const { t } = useTranslation('db');
    const { showConfirm, showAlert } = useModals();
    const { withLogging } = useActionLogger();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState<FieldFormData>(initialFieldForm);
    const [jsonError, setJsonError] = useState<string | null>(null);

    const { data, isFetching, isLoadingError, refetch } = useQuery({
        queryKey: FIELDS_KEY,
        queryFn: async () => {
            const [fields, groups] = await Promise.all([adminFieldsApi.getFields(), adminFieldsApi.getGroups()]);
            return { fields: fields || NO_FIELDS, groups: groups || NO_GROUPS };
        },
        staleTime: 0
    });
    const fields = data?.fields ?? NO_FIELDS;
    const groups = data?.groups ?? NO_GROUPS;

    // The same rows feed the public filters and the admin forms, each under its own key.
    const refreshFields = () => {
        for (const queryKey of [FIELDS_KEY, ['filtersConfig'], adminQueryKeys.publicConfigFields]) {
            void queryClient.invalidateQueries({ queryKey });
        }
    };

    const showError = (error: unknown) =>
        showAlert(t('common.error'), error instanceof Error ? error.message : 'Error', 'error');

    const checkJson = (text: string) => setJsonError(isValidJson(text) ? null : t('admin_fields.modal.json_error'));

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        const isCheckbox = e.target instanceof HTMLInputElement && e.target.type === 'checkbox';
        const nextValue = isCheckbox ? (e.target as HTMLInputElement).checked : value;
        setFormData(prev => ({ ...prev, [name]: nextValue }));
        if (name === 'parser_config') checkJson(value);
    };

    const handleSelectChange = (name: string, value: unknown) => {
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const openForm = (form: FieldFormData, editing: boolean) => {
        setFormData(form);
        setIsEditing(editing);
        if (form.parser_config.trim()) checkJson(form.parser_config);
        else setJsonError(null);
        setIsModalOpen(true);
    };

    const handleDelete = (id: string) => {
        showConfirm(
            t('common.confirm_delete_title'),
            t('common.confirm_delete'),
            async () => {
                try {
                    await withLogging('delete_field', () => adminFieldsApi.deleteField(id), { id });
                    refreshFields();
                    showAlert(t('common.success'), t('admin_fields.field_deleted'), 'success');
                } catch (error: unknown) {
                    showError(error);
                }
            },
            { confirmVariant: 'danger' }
        );
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (jsonError) return;
        setIsSaving(true);
        try {
            const payload = toFieldPayload(formData);
            const { id } = formData;
            if (isEditing && id) {
                await withLogging('update_field', () => adminFieldsApi.updateField(id, payload), { id, payload });
            } else {
                await withLogging('insert_field', () => adminFieldsApi.insertField(payload), { payload });
            }
            setIsModalOpen(false);
            refreshFields();
            showAlert(t('common.success'), t('common.save_success'), 'success');
        } catch (error: unknown) {
            showError(error);
        } finally {
            setIsSaving(false);
        }
    };

    const groupOptions: SelectOption[] = [
        { value: '', label: t('common.select_option') },
        ...groups.map(g => ({ value: String(g.id || ''), label: String(g.label_key || '') }))
    ];

    const dataTypeOptions: SelectOption[] = [
        { value: 'integer', label: t('admin_fields.options.integer') },
        { value: 'numeric', label: t('admin_fields.options.numeric') },
        { value: 'boolean', label: t('admin_fields.options.boolean') },
        { value: 'text', label: t('admin_fields.options.text') }
    ];

    const sourceTypeOptions: SelectOption[] = [
        { value: 'osm', label: 'OSM PBF' },
        { value: 'scraper', label: t('admin_fields.options.scraper') },
        { value: 'api', label: t('admin_fields.options.api') },
        { value: 'gus', label: t('admin_fields.options.gus') },
        { value: 'manual', label: t('admin_fields.options.manual') }
    ];

    return {
        t,
        fields,
        groups,
        isModalOpen,
        setIsModalOpen,
        isLoading: isFetching || isSaving,
        isLoadError: isLoadingError,
        reload: () => void refetch(),
        isEditing,
        formData,
        jsonError,
        groupOptions,
        dataTypeOptions,
        sourceTypeOptions,
        handleInputChange,
        handleSelectChange,
        handleEdit: (row: FieldRow) => openForm(toFieldForm(row), true),
        handleAddNew: () => openForm(initialFieldForm, false),
        handleDelete,
        handleSubmit
    };
}
