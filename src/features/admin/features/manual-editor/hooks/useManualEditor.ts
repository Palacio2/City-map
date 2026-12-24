import { useState, useEffect, useMemo, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import imageCompression from 'browser-image-compression';
import { useTranslation } from 'react-i18next';
import { adminGeoApi } from '@/features/admin/core/api/adminGeoApi';
import { geoQueryKeys } from '../config/geoQueryKeys';
import { useModals } from '@/features/admin/core/context/useModals';
import { useActionGuard } from '@/features/admin/core/hooks/useActionGuard';
import type { NormalizedPoiPoint } from '@/features/admin/core/types/geo.types';
import { adminErrorText } from '@/features/admin/core/utils/adminErrorText';
import { manualEditorApi } from '../api/manualEditorApi';
import type { Entity } from '../types';
import { getCompleteness } from '../utils/completeness';
import { clearDistrictDraft, readDistrictDraft, readPhotoDraft, savePhotoDraft, updateDistrictDraft } from '../utils/districtDraft';

// photo_url is sent only together with a new upload: the loaded value is outdated after the first one.
const READ_ONLY_FIELDS = ['id', 'district_id', 'city_id', 'created_at', 'updated_at', 'photo_url', 'photo_preview_url'];
const GIS_FIELDS = ['geojson', 'poi_data'];

export const useManualEditor = (selectedDistrict: Entity | null, setSelectedDistrict: (d: Entity | null) => void) => {
    const { t } = useTranslation('db');
    const { showAlert, showConfirm } = useModals();
    const { canDo } = useActionGuard();
    const queryClient = useQueryClient();

    const [formData, setFormData] = useState<Record<string, unknown>>({});
    // What was edited here and is not saved yet; everything else may have been changed by another administrator.
    const [changes, setChanges] = useState<Record<string, unknown>>({});
    const [photoFile, setPhotoFile] = useState<File | null>(null);
    const [photoPreview, setPhotoPreview] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [isMapEditorOpen, setIsMapEditorOpen] = useState(false);
    const lastPhotoRequest = useRef(0);
    const [isRestored, setIsRestored] = useState(false);
    const [reloads, setReloads] = useState(0);
    const districtId = selectedDistrict?.id;
    const hasChanges = Object.keys(changes).length > 0 || !!photoFile;

    const updateFormData = (edited: Record<string, unknown>) => {
        setFormData(prev => ({ ...prev, ...edited }));
        setChanges(prev => ({ ...prev, ...edited }));
        if (districtId) updateDistrictDraft(districtId, edited);
    };

    useEffect(() => {
        let active = true;
        setFormData({});
        setChanges({});
        setPhotoFile(null);
        setPhotoPreview(null);
        setIsRestored(false);
        // A picture still being compressed belongs to the previous district.
        lastPhotoRequest.current++;
        setIsMapEditorOpen(false);
        if (!districtId) return;
        setLoading(true);

        const loadData = async () => {
            try {
                const data = await adminGeoApi.getDistrictData(districtId);
                if (!active) return;
                if (data) {
                    const draft = readDistrictDraft(districtId);
                    setFormData({ ...data, ...draft });
                    setChanges(draft);
                    const photo = readPhotoDraft(districtId);
                    setPhotoFile(photo);
                    setPhotoPreview(photo ? URL.createObjectURL(photo) : (data.photo_preview_url as string) || null);
                    setIsRestored(!!photo || Object.keys(draft).length > 0);
                } else {
                    setSelectedDistrict(null);
                }
            } catch (err: unknown) {
                if (!active) return;
                console.error(err);
                const msg = err instanceof Error ? err.message : 'Unknown error';
                const isMissing = msg.includes('Район не знайдено') || msg.includes('Cannot coerce');
                setSelectedDistrict(null);
                showAlert(t('common.error'), isMissing ? t('admin_manual.editor.not_found', 'Район не знайдено або немає доступу') : msg, 'error');
            } finally {
                if (active) setLoading(false);
            }
        };
        loadData();
        return () => { active = false; };
    }, [districtId, reloads, setSelectedDistrict, showAlert, t]);

    useEffect(() => () => {
        if (photoPreview?.startsWith('blob:')) URL.revokeObjectURL(photoPreview);
    }, [photoPreview]);

    const handleSave = async () => {
        if (!districtId || loading) return;
        setLoading(true);
        try {
            const excluded = canDo('manual.gis') ? READ_ONLY_FIELDS : [...READ_ONLY_FIELDS, ...GIS_FIELDS];
            const payload = Object.fromEntries(Object.entries(changes).filter(([key]) => !excluded.includes(key)));
            await manualEditorApi.saveDistrict(districtId, payload, photoFile);

            clearDistrictDraft(districtId);
            setChanges({});
            setPhotoFile(null);
            setIsRestored(false);
            // The sidebar shows whether each district is published.
            queryClient.invalidateQueries({ queryKey: geoQueryKeys.districts() });
            showAlert(t('common.success'), t('admin_manual.editor.save_success'), 'success');
        } catch (e: unknown) {
            showAlert(t('common.error'), adminErrorText(e, t), 'error');
        } finally {
            setLoading(false);
        }
    };

    const discardThen = (next: () => void) => {
        if (!districtId || !hasChanges) return next();
        showConfirm(t('admin_manual.editor.discard_title'), t('admin_manual.editor.discard_desc'), () => {
            clearDistrictDraft(districtId);
            next();
        }, { confirmVariant: 'danger', confirmText: t('admin_manual.editor.discard') });
    };
    const handleCancel = () => discardThen(() => setSelectedDistrict(null));
    const handleDiscard = () => discardThen(() => setReloads(count => count + 1));

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const request = ++lastPhotoRequest.current;
        const target = districtId;
        try {
            const compressedFile = await imageCompression(file, { maxSizeMB: 0.3, maxWidthOrHeight: 1200, useWebWorker: false, fileType: 'image/webp' });
            if (request !== lastPhotoRequest.current || !target) return;
            savePhotoDraft(target, compressedFile);
            setPhotoFile(compressedFile);
            setPhotoPreview(URL.createObjectURL(compressedFile));
        } catch (error) {
            console.error('Compression error:', error);
            showAlert(t('common.error'), error instanceof Error ? error.message : 'Error', 'error');
        }
    };

    const completeness = useMemo(() => getCompleteness(formData, photoPreview), [formData, photoPreview]);

    return {
        formData, photoPreview, loading, completeness, handleFileChange, handleSave, handleCancel, handleDiscard, hasChanges, isRestored,
        // The map editor copies points when it opens, so it has to wait for the data.
        isMapEditorOpen: isMapEditorOpen && !loading,
        setIsMapEditorOpen,
        handleFieldChange: (key: string, value: unknown) => updateFormData({ [key]: value }),
        handleSaveMapData: (pois: NormalizedPoiPoint[], counts: Record<string, number>) => updateFormData({ poi_data: pois, ...counts })
    };
};
