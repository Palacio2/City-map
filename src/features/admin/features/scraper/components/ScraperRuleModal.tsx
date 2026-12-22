import BaseModal from '@/features/admin/core/ui/BaseModal';
import { Button } from '@/features/admin/core/ui/Button';
import { Input, FormGroup } from '@/features/admin/core/ui/Input';
import { CustomSelect } from '@/shared/ui/CustomSelect';
import type { useScraperManager } from '../hooks/useScraperManager';

export default function ScraperRuleModal({ logic }: { logic: ReturnType<typeof useScraperManager> }) {
    const { t } = logic;

    const modalActions = (
        <>
            <Button variant="cancel" size="sm" onClick={() => logic.setIsModalOpen(false)} disabled={logic.isLoading}>
                {t('common.cancel')}
            </Button>
            <Button type="submit" form="scraperForm" variant="primary" size="sm" disabled={logic.isLoading}>
                {logic.isLoading ? t('common.saving') : t('common.save')}
            </Button>
        </>
    );

    return (
        <BaseModal isOpen={logic.isModalOpen} onClose={() => logic.setIsModalOpen(false)} title={logic.isEditing ? t('admin_scraper.modal.title_edit') : t('admin_scraper.modal.title_add')} maxWidth="650px" actions={modalActions}>
            <form id="scraperForm" onSubmit={logic.handleSubmit} className="flex flex-col gap-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <FormGroup label={t('admin_scraper.modal.country')} className="mb-0">
                        <Input required type="text" name="country_code" value={logic.formData.country_code} onChange={logic.handleInputChange} className="uppercase text-xs" />
                    </FormGroup>
                    <FormGroup label={t('admin_scraper.modal.platform')} className="mb-0">
                        <Input required type="text" name="platform" value={logic.formData.platform} onChange={logic.handleInputChange} className="text-xs" />
                    </FormGroup>
                    <FormGroup label={t('admin_scraper.modal.type')} className="mb-0">
                        <CustomSelect
                            options={logic.typeOptions}
                            value={logic.formData.type}
                            onChange={(val) => logic.handleSelectChange('type', val)}
                            size="sm"
                        />
                    </FormGroup>
                </div>

                <FormGroup label={t('admin_scraper.modal.selector')} className="mb-0">
                    <Input required type="text" name="item_selector" value={logic.formData.item_selector} onChange={logic.handleInputChange} className="font-mono text-xs" />
                </FormGroup>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <FormGroup label={t('admin_scraper.modal.price_regex')} className="mb-0">
                        <Input required type="text" name="price_regex" value={logic.formData.price_regex} onChange={logic.handleInputChange} className="font-mono text-xs" />
                    </FormGroup>
                    <FormGroup label={t('admin_scraper.modal.sqm_regex')} className="mb-0">
                        <Input required type="text" name="sqm_regex" value={logic.formData.sqm_regex} onChange={logic.handleInputChange} className="font-mono text-xs" />
                    </FormGroup>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 rounded-2xl border border-[#d6ccbf] dark:border-[#4a3f37] bg-main/30">
                    <FormGroup label={t('admin_scraper.modal.min_price')} className="mb-0">
                        <Input required type="number" name="min_price" value={logic.formData.min_price} onChange={logic.handleInputChange} className="font-mono text-xs" />
                    </FormGroup>
                    <FormGroup label={t('admin_scraper.modal.max_price')} className="mb-0">
                        <Input required type="number" name="max_price" value={logic.formData.max_price} onChange={logic.handleInputChange} className="font-mono text-xs" />
                    </FormGroup>
                    <FormGroup label={t('admin_scraper.modal.min_sqm')} className="mb-0">
                        <Input required type="number" name="min_sqm" value={logic.formData.min_sqm} onChange={logic.handleInputChange} className="font-mono text-xs" />
                    </FormGroup>
                    <FormGroup label={t('admin_scraper.modal.max_sqm')} className="mb-0">
                        <Input required type="number" name="max_sqm" value={logic.formData.max_sqm} onChange={logic.handleInputChange} className="font-mono text-xs" />
                    </FormGroup>
                </div>

                <label className="flex items-center gap-2 cursor-pointer p-3 border border-[#d6ccbf] dark:border-[#4a3f37] rounded-xl hover:bg-main/30 transition-colors">
                    <input type="checkbox" name="is_active" checked={logic.formData.is_active} onChange={logic.handleInputChange} className="w-4 h-4 rounded-sm accent-primary cursor-pointer" />
                    <span className="text-xs font-bold text-textMain">{t('admin_scraper.modal.is_active')}</span>
                </label>
            </form>
        </BaseModal>
    );
}
