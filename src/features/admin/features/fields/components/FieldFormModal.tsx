import { FaCode } from 'react-icons/fa';
import { LANGUAGES } from '@shared/languages';
import BaseModal from '@/features/admin/core/ui/BaseModal';
import { Button } from '@/features/admin/core/ui/Button';
import { Input, FormGroup } from '@/features/admin/core/ui/Input';
import { CustomSelect } from '@/shared/ui/CustomSelect';
import type { useFieldsManager } from '../hooks/useFieldsManager';

export default function FieldFormModal({ logic }: { logic: ReturnType<typeof useFieldsManager> }) {
    const { t } = logic;

    const modalActions = (
        <>
            <Button variant="cancel" size="sm" onClick={() => logic.setIsModalOpen(false)} disabled={logic.isLoading}>
                {t('common.cancel')}
            </Button>
            <Button type="submit" form="fieldForm" variant="primary" size="sm" disabled={logic.isLoading || Boolean(logic.jsonError)}>
                {logic.isLoading ? t('common.saving') : t('common.save')}
            </Button>
        </>
    );

    return (
        <BaseModal isOpen={logic.isModalOpen} onClose={() => logic.setIsModalOpen(false)} title={logic.isEditing ? t('admin_fields.modal.title_edit') : t('admin_fields.modal.title_add')} maxWidth="680px" actions={modalActions}>
            <form id="fieldForm" onSubmit={logic.handleSubmit} className="flex flex-col gap-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <FormGroup label={t('admin_fields.modal.field_code')} className="mb-0">
                        <Input required type="text" name="field_code" pattern="[a-z][a-z0-9_]*" title={t('admin_fields.modal.code_hint')} value={logic.formData.field_code} onChange={logic.handleInputChange} disabled={logic.isEditing} className="font-mono text-xs h-9 font-bold" />
                    </FormGroup>
                    <FormGroup label={t('admin_fields.modal.admin_label')} className="mb-0">
                        <Input required type="text" name="admin_label" value={logic.formData.admin_label} onChange={logic.handleInputChange} className="h-9 text-xs font-semibold" />
                    </FormGroup>
                </div>

                <fieldset className="m-0 p-3 border border-[#d6ccbf] dark:border-[#4a3f37] rounded-xl">
                    <legend className="px-1 text-xs font-bold text-textMain">{t('admin_fields.modal.site_names')}</legend>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {LANGUAGES.map(language => (
                            <FormGroup key={language} label={language.toUpperCase()} className="mb-0">
                                <Input required type="text" name={`label_${language}`} maxLength={80} value={logic.formData.labels[language]} onChange={e => logic.handleNameChange(language, e.target.value)} className="h-9 text-xs" />
                            </FormGroup>
                        ))}
                    </div>
                    <p className="m-0 mt-2 text-[11px] text-textMuted">{t('admin_fields.modal.site_names_hint')}</p>
                </fieldset>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <FormGroup label={t('admin_fields.modal.icon')} className="mb-0">
                        <Input required type="text" name="icon" value={logic.formData.icon} onChange={logic.handleInputChange} className="h-9 text-xs" />
                    </FormGroup>
                    <FormGroup label={t('admin_fields.modal.ui_group')} className="mb-0">
                        <CustomSelect
                            options={logic.groupOptions}
                            value={logic.formData.ui_group}
                            onChange={(val) => logic.handleSelectChange('ui_group', val)}
                            size="sm"
                        />
                        {logic.groupError && <p role="alert" className="m-0 mt-1 text-rose-600 text-[11px] font-bold">{logic.groupError}</p>}
                    </FormGroup>
                </div>

                <FormGroup label={t('admin_fields.modal.sort_order')} className="mb-0">
                    <Input type="number" name="sort_order" value={logic.formData.sort_order ?? 0} onChange={logic.handleInputChange} className="h-9 text-xs" />
                </FormGroup>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <FormGroup label={t('admin_fields.modal.data_type')} className="mb-0">
                        <CustomSelect
                            options={logic.dataTypeOptions}
                            value={logic.formData.data_type}
                            onChange={(val) => logic.handleSelectChange('data_type', val)}
                            size="sm"
                        />
                    </FormGroup>
                    <FormGroup label={t('admin_fields.modal.source_type')} className="mb-0">
                        <CustomSelect
                            options={logic.sourceTypeOptions}
                            value={logic.formData.source_type}
                            onChange={(val) => logic.handleSelectChange('source_type', val)}
                            size="sm"
                        />
                    </FormGroup>
                </div>

                <div className="flex flex-wrap gap-4 p-3 bg-main/50 rounded-xl border border-[#d6ccbf] dark:border-[#4a3f37] text-xs">
                    <label className="flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" name="is_active" checked={logic.formData.is_active} onChange={logic.handleInputChange} className="accent-primary w-4 h-4 rounded-sm cursor-pointer" />
                        <span className="font-bold text-textMain">{t('admin_fields.modal.is_active')}</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" name="is_visible_table" checked={logic.formData.is_visible_table} onChange={logic.handleInputChange} className="accent-primary w-4 h-4 rounded-sm cursor-pointer" />
                        <span className="font-bold text-textMain">{t('admin_fields.modal.visible_table')}</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" name="is_visible_form" checked={logic.formData.is_visible_form} onChange={logic.handleInputChange} className="accent-primary w-4 h-4 rounded-sm cursor-pointer" />
                        <span className="font-bold text-textMain">{t('admin_fields.modal.visible_form')}</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer text-amber-600 dark:text-amber-500">
                        <input type="checkbox" name="is_premium" checked={logic.formData.is_premium} onChange={logic.handleInputChange} className="accent-amber-500 w-4 h-4 rounded-sm cursor-pointer" />
                        <span className="font-bold">{t('admin_fields.modal.premium_field')}</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer text-rose-600 dark:text-rose-500">
                        <input type="checkbox" name="is_realtor_only" checked={logic.formData.is_realtor_only} onChange={logic.handleInputChange} className="accent-rose-500 w-4 h-4 rounded-sm cursor-pointer" />
                        <span className="font-bold">{t('admin_fields.modal.realtor_field')}</span>
                    </label>
                </div>

                <FormGroup
                    label={
                        <span className="flex items-center justify-between w-full">
                            <span className="flex items-center gap-1">
                                <FaCode className="text-primary text-xs"/>
                                {t('admin_fields.modal.parser_config')}
                            </span>
                            {logic.jsonError && <span className="text-rose-600 font-mono text-[10px] font-bold">{logic.jsonError}</span>}
                        </span>
                    }
                    className="mb-0"
                >
                    <textarea
                        name="parser_config"
                        value={logic.formData.parser_config}
                        onChange={logic.handleInputChange}
                        rows={6}
                        className={`w-full border rounded-xl p-3 font-mono text-xs outline-hidden bg-main/40 dark:bg-main/60 text-textMain focus:bg-surface focus:border-primary transition-colors shadow-2xs ${logic.jsonError ? 'border-rose-500' : 'border-[#d6ccbf] dark:border-[#4a3f37]'}`}
                        spellCheck="false"
                    />
                </FormGroup>
            </form>
        </BaseModal>
    );
}
