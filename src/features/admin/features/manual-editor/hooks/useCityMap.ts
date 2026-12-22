import { useState, useEffect, useMemo, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useDynamicFields } from '@/features/admin/core/hooks/useDynamicFields';
import { useModals } from '@/features/admin/core/context/useModals';
import type { GeoFeatureData } from '@/features/admin/core/types/geo.types';
import { loadCityMapData } from '@/features/admin/features/map/api/cityMapDataApi';
import type { MapLayer } from '@/features/admin/features/map/types';
import type { Entity } from '../types';

export function useCityMap(isOpen: boolean, city: Entity | null) {
    const { t } = useTranslation('db');
    const { showAlert } = useModals();
    const { fieldsConfig } = useDynamicFields();
    const [mapData, setMapData] = useState<GeoFeatureData[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<Error | null>(null);
    const [activeLayer, setActiveLayer] = useState<MapLayer>('polygons');

    useEffect(() => {
        let active = true;
        setMapData([]);
        setError(null);
        if (!isOpen || !city) return;
        setActiveLayer('polygons');
        setLoading(true);

        loadCityMapData(city.id)
            .then(data => { if (active) setMapData(data); })
            .catch((err: unknown) => { if (active) setError(err instanceof Error ? err : new Error(String(err))); })
            .finally(() => { if (active) setLoading(false); });
        return () => { active = false; };
    }, [city, isOpen]);

    useEffect(() => {
        if (error) showAlert(t('common.error'), error.message, 'error');
    }, [error, showAlert, t]);

    const pois = useMemo(() => mapData.flatMap(district => district.poi_data || []), [mapData]);

    const getLabelForKey = useCallback((key: string) => {
        return fieldsConfig.find(f => f.key === key || f.key === `${key}_count`)?.label || key;
    }, [fieldsConfig]);

    return { t, fieldsConfig, mapData, pois, loading, activeLayer, setActiveLayer, getLabelForKey };
}
