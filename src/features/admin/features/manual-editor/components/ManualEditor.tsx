import { useTranslation } from 'react-i18next';
import { FaMapMarkedAlt } from 'react-icons/fa';
import { useDynamicFields } from '@/features/admin/core/hooks/useDynamicFields';
import { useActionGuard } from '@/features/admin/core/hooks/useActionGuard';
import { DynamicFormRenderer } from '@/features/admin/core/ui/DynamicFormRenderer';
import { Button } from '@/features/admin/core/ui/Button';
import MapEditorModal from '@/features/admin/features/map/components/MapEditorModal';
import { useManualEditor } from '../hooks/useManualEditor';
import type { ManualSelection } from '../types';
import CompletenessCard from './CompletenessCard';
import DistrictPhotoCard from './DistrictPhotoCard';
import EditorHeader from './EditorHeader';

type ManualEditorProps = Pick<ManualSelection, 'selectedCity' | 'selectedDistrict' | 'setSelectedDistrict'>;

export default function ManualEditor({ selectedCity, selectedDistrict, setSelectedDistrict }: ManualEditorProps) {
    const { t } = useTranslation('db');
    const { canDo } = useActionGuard();
    const { fieldsConfig } = useDynamicFields();
    const {
        formData, photoPreview, loading, isMapEditorOpen, setIsMapEditorOpen,
        completeness, handleFileChange, handleSave, handleFieldChange,
        handleSaveMapData, handleCancel, handleDiscard, hasChanges, isRestored
    } = useManualEditor(selectedDistrict, setSelectedDistrict);

    if (!selectedDistrict) {
        return (
            <div className="h-full flex flex-col items-center justify-center text-textMuted bg-surface rounded-3xl border border-[#d6ccbf] dark:border-[#4a3f37] p-8 text-center shadow-xs">
                <div className="w-14 h-14 bg-main rounded-2xl border border-[#d6ccbf] dark:border-[#4a3f37] flex items-center justify-center text-2xl mb-3 shadow-2xs">
                    📝
                </div>
                <h3 className="text-sm font-bold text-textMain m-0 mb-1">
                    {t('admin_manual.editor.no_district')}
                </h3>
                <p className="text-xs text-textMuted m-0 max-w-xs font-medium">
                    {t('admin_manual.editor.empty_desc')}
                </p>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-6">
            <MapEditorModal
                isOpen={isMapEditorOpen}
                onClose={() => setIsMapEditorOpen(false)}
                rowData={{ ...formData, id: selectedDistrict.id, name: selectedDistrict.name }}
                onSaveMapData={handleSaveMapData}
                readOnly={!canDo('manual.gis')}
            />
            <EditorHeader
                cityName={selectedCity?.name}
                districtName={selectedDistrict.name}
                isPublished={formData.is_available === true}
                loading={loading}
                notice={hasChanges ? t(isRestored ? 'admin_manual.editor.restored' : 'admin_manual.editor.unsaved') : null}
                onDiscard={handleDiscard}
                onPublishToggle={isPublished => handleFieldChange('is_available', isPublished)}
                onCancel={handleCancel}
                onSave={handleSave}
            />

            {/* Edits made while saving would be lost, because saving clears the draft. */}
            <fieldset disabled={loading} className="contents">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <CompletenessCard completeness={completeness} />

                <div className="bg-surface p-4 sm:p-5 rounded-2xl border border-[#d6ccbf] dark:border-[#4a3f37] shadow-xs flex flex-col items-center justify-center text-center gap-2">
                    <div className="w-11 h-11 bg-primary-subtle text-primary rounded-2xl border border-primary/20 flex items-center justify-center text-lg shadow-2xs">
                        <FaMapMarkedAlt />
                    </div>
                    <div>
                        <h4 className="m-0 text-sm font-bold text-textMain">{t('admin_manual.editor.gis_module')}</h4>
                        <p className="m-0 text-xs text-textMuted mt-0.5 font-medium">{t('admin_manual.editor.gis_desc')}</p>
                    </div>
                    {(canDo('manual.gis') || canDo('manual.save')) && (
                        <Button variant="primary" size="sm" onClick={() => setIsMapEditorOpen(true)} className="mt-1">
                            {t('admin_manual.editor.map_editor')}
                        </Button>
                    )}
                </div>
            </div>

            <DistrictPhotoCard districtName={selectedDistrict.name} photoPreview={photoPreview} onFileChange={handleFileChange} />

            <div className="bg-surface p-5 sm:p-6 rounded-2xl border border-[#d6ccbf] dark:border-[#4a3f37] shadow-xs">
                <DynamicFormRenderer
                    fieldsConfig={fieldsConfig}
                    formData={formData}
                    onChange={handleFieldChange}
                    readOnly={!canDo('manual.save')}
                />
            </div>
            </fieldset>
        </div>
    );
}
