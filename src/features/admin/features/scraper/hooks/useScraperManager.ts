import { useTranslation } from 'react-i18next';
import { adminScraperApi } from '../api/adminScraperApi';
import { useCrudManager } from '@/features/admin/core/hooks/useCrudManager';
import type { SelectOption } from '@/shared/ui/CustomSelect';
import type { ScraperRule, ScraperRuleForm } from '../types';

const initialForm: ScraperRuleForm = {
    country_code: 'PL',
    platform: 'otodom',
    type: 'sale',
    item_selector: 'article',
    price_regex: '',
    sqm_regex: '',
    min_price: 0,
    max_price: 999999999,
    min_sqm: 0,
    max_sqm: 99999,
    is_active: true
};

export function useScraperManager() {
    const { t } = useTranslation('db');

    const crud = useCrudManager<ScraperRuleForm>({
        queryKey: ['scraperRules'],
        fetchFn: adminScraperApi.getRules,
        createFn: adminScraperApi.insertRule,
        updateFn: adminScraperApi.updateRule,
        deleteFn: adminScraperApi.deleteRule,
        initialForm,
        entityName: 'scraper_rule'
    });

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value, type, checked } = e.target;
        const nextValue = type === 'checkbox' ? checked : type === 'number' ? Number(value) : value;
        crud.setFormData(prev => ({ ...prev, [name]: nextValue }));
    };

    const handleSelectChange = (name: string, value: unknown) => {
        crud.setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        // The input only looks uppercase; the scraper matches the stored code exactly.
        crud.saveMutation.mutate({ ...crud.formData, country_code: crud.formData.country_code.trim().toUpperCase() });
    };

    const typeOptions: SelectOption[] = [
        { value: 'sale', label: t('admin_scraper.type.sale') },
        { value: 'rent', label: t('admin_scraper.type.rent') }
    ];

    return {
        t,
        rules: crud.items as ScraperRule[],
        isModalOpen: crud.isModalOpen,
        setIsModalOpen: crud.setIsModalOpen,
        isLoading: crud.isLoading || crud.saveMutation.isPending,
        isEditing: crud.isEditing,
        formData: crud.formData,
        typeOptions,
        handleInputChange,
        handleSelectChange,
        handleEdit: (rule: ScraperRule) => crud.handleEdit(rule),
        handleAddNew: crud.handleAddNew,
        handleDelete: crud.handleDelete,
        handleSubmit
    };
}
