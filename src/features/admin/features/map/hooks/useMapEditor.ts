import { useState, useCallback, useMemo, useRef } from 'react';
import * as turf from '@turf/turf';
import type { Polygon, MultiPolygon, Feature } from 'geojson';
import type { Map as LeafletMap } from 'leaflet';
import { useTranslation } from 'react-i18next';
import { useDynamicFields } from '@/features/admin/core/hooks/useDynamicFields';
import { normalizePoiData } from '@/features/admin/core/utils/poiData';
import type { NormalizedPoiPoint } from '@/features/admin/core/types/geo.types';
import { useModals } from '@/features/admin/core/context/useModals';
import type { IndexedPoiPoint, MapEditorModalProps } from '../types';
import { getUpdatedPoiCounts, toPoiType } from '../utils/poiCounts';

/**
 * Editing state lives as long as the open dialog. It is deliberately not reset
 * when `rowData` changes identity: parents re-render while points are unsaved.
 */
export function useMapEditor({ rowData, onSaveMapData, onClose }: Pick<MapEditorModalProps, 'rowData' | 'onSaveMapData' | 'onClose'>) {
    const { t } = useTranslation('db');
    const { showAlert, showConfirm } = useModals();
    const { metricGroups, fieldsConfig } = useDynamicFields();

    const [initialPois] = useState<NormalizedPoiPoint[]>(() => normalizePoiData(rowData?.poi_data));
    const [localPois, setLocalPois] = useState(initialPois);
    // A type is visible unless it was switched off.
    const [activeFilters, setActiveFilters] = useState<Record<string, boolean>>({});
    const [selectedPoiIndex, setSelectedPoiIndex] = useState<number | null>(null);
    const [isAddingMode, setIsAddingMode] = useState(false);
    const [newPoiType, setNewPoiType] = useState('');
    const mapRef = useRef<LeafletMap>(null);

    const getFieldByPoiType = useCallback((type: string) => {
        const cleanType = toPoiType(type);
        return fieldsConfig.find(f => f.key === cleanType || f.key === `${cleanType}_count`);
    }, [fieldsConfig]);

    const handleMapClick = useCallback((e: { latlng: { lat: number; lng: number } }) => {
        if (!isAddingMode || !newPoiType) return;
        const { lat, lng } = e.latlng;

        if (rowData?.geojson) {
            const geojson = rowData.geojson as Feature<Polygon | MultiPolygon> | Polygon | MultiPolygon;
            const polygon = geojson.type === 'Feature' ? geojson : turf.feature(geojson);

            if (!turf.booleanPointInPolygon(turf.point([lng, lat]), polygon)) {
                showAlert(t('common.error'), t('admin_map.editor.out_of_bounds'), 'error');
                return;
            }
        }

        const typeToSave = toPoiType(newPoiType);
        setLocalPois(prev => [...prev, [lat, lng, typeToSave, 'manual']]);
        setActiveFilters(prev => ({ ...prev, [typeToSave]: true, [`${typeToSave}_count`]: true }));
        setIsAddingMode(false);
        setNewPoiType('');
    }, [isAddingMode, newPoiType, rowData, t, showAlert]);

    const handleDeletePoi = useCallback((index: number) => {
        setLocalPois(prev => prev.filter((_, i) => i !== index));
        setSelectedPoiIndex(null);
    }, []);

    const handleSave = useCallback(() => {
        onSaveMapData(localPois, getUpdatedPoiCounts(fieldsConfig, initialPois, localPois));
        onClose();
    }, [fieldsConfig, initialPois, localPois, onSaveMapData, onClose]);

    /** Escape and a click outside must not throw away edited points. */
    const requestClose = () => {
        if (localPois === initialPois) return onClose();
        showConfirm(t('admin_manual.editor.discard_title'), t('admin_map.editor.discard_desc'), onClose,
            { confirmVariant: 'danger', confirmText: t('admin_manual.editor.discard') });
    };

    const filteredPois = useMemo(() => localPois
        // Keep real tuples: the map fits its bounds only to array points.
        .map((poi, originalIndex): IndexedPoiPoint => Object.assign([...poi] as NormalizedPoiPoint, { originalIndex }))
        .filter(poi => activeFilters[poi[2]] !== false), [localPois, activeFilters]);

    const poiFields = useMemo(() => fieldsConfig.filter(f => f.is_osm), [fieldsConfig]);

    const handleFilterToggle = useCallback((fieldKey: string) => {
        setActiveFilters(prev => {
            const isVisible = prev[fieldKey] === false;
            return { ...prev, [fieldKey]: isVisible, [toPoiType(fieldKey)]: isVisible };
        });
    }, []);

    return {
        t, metricGroups, fieldsConfig, activeFilters, localPois, selectedPoiIndex, setSelectedPoiIndex,
        isAddingMode, setIsAddingMode, newPoiType, setNewPoiType, mapRef, getFieldByPoiType,
        handleMapClick, handleDeletePoi, handleSave, requestClose, filteredPois, poiFields, handleFilterToggle
    };
}

export type MapEditorLogic = ReturnType<typeof useMapEditor>;
