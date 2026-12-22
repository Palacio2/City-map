import { useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { adminGeoApi } from '@/features/admin/core/api/adminGeoApi';
import { useModals } from '@/features/admin/core/context/useModals';
import { useActionLogger } from '@/features/admin/core/hooks/useActionLogger';
import { geoQueryKeys } from '@/features/admin/features/manual-editor/config/geoQueryKeys';
import { adminParserApi } from '../api/adminParserApi';
import type { EntityItem, FoundDistrict, LogEntry } from '../types';

const EMPTY_FOUND: FoundDistrict[] = [];

interface GeoJsonFeature {
    properties?: { name?: string };
}

export function useDistrictActions(city: EntityItem | null, setLogs: (logs: LogEntry[]) => void) {
    const { t, i18n } = useTranslation('db');
    const { showConfirm, showAlert } = useModals();
    const { withLogging } = useActionLogger();
    const queryClient = useQueryClient();
    const [loading, setLoading] = useState(false);
    // Scan results belong to the scanned city and must not be offered to another one.
    const [scan, setScan] = useState<{ cityId: string; districts: FoundDistrict[] } | null>(null);
    const cityId = city?.id;

    const foundDistrictsOSM = useMemo(() => (scan && scan.cityId === cityId ? scan.districts : EMPTY_FOUND), [scan, cityId]);

    const hideFoundDistricts = (names: string[]) => {
        setScan(prev => prev && { ...prev, districts: prev.districts.filter(d => !names.includes(d.name)) });
    };

    // The manual editor shows the same lists.
    const refreshDistricts = () => queryClient.invalidateQueries({ queryKey: geoQueryKeys.districts() });

    const showError = (error: unknown) => showAlert(t('common.error'), error instanceof Error ? error.message : 'Error', 'error');

    const scanOSM = async () => {
        if (!city) return;
        setLoading(true);
        try {
            const { districts } = await adminParserApi.findDistrictsOSM(city.name);
            setScan({ cityId: city.id, districts: districts || [] });
        } catch {
            showAlert(t('common.error'), t('admin_parser.errors.scan_osm'), 'error');
        } finally {
            setLoading(false);
        }
    };

    const createDistrictsInDb = async (districts: FoundDistrict[]) => {
        if (!cityId) return;
        setLoading(true);
        try {
            const names = districts.map(d => d.name);
            await withLogging('create_districts_from_osm', () => adminGeoApi.createDistricts(cityId, names), { cityId, names });
            await refreshDistricts();
            hideFoundDistricts(names);
        } catch {
            showAlert(t('common.error'), t('admin_parser.errors.create_districts'), 'error');
        } finally {
            setLoading(false);
        }
    };

    const deleteDbDistrict = (id: string) => {
        showConfirm(t('parserLogic.deleteWarningTitle'), t('parserLogic.deleteWarningMessage'), async () => {
            try {
                await withLogging('delete_district', () => adminGeoApi.deleteDistrict(id), { id });
                await refreshDistricts();
            } catch (error: unknown) {
                showError(error);
            }
        });
    };

    const importBoundariesGeoJSON = async (file: File) => {
        if (!cityId) return;
        setLoading(true);
        setLogs([]);
        try {
            const geoJson = JSON.parse(await file.text()) as { features: GeoJsonFeature[] };
            const features = geoJson.features
                .filter(feature => feature.properties?.name)
                .map(feature => ({ name: feature.properties?.name, geojson: feature }));

            const result = await withLogging('import_geojson_boundaries', () => adminGeoApi.importGeoJson(cityId, features), { cityId, count: features.length });

            setLogs([{
                id: Date.now(),
                time: new Date().toLocaleTimeString(i18n.language === 'uk' ? 'uk-UA' : 'pl-PL', { hour12: false }),
                msg: t('parserLogic.importComplete', { count: result.count }),
                type: 'info'
            }]);
            await refreshDistricts();
        } catch (error: unknown) {
            setLogs([{ id: Date.now(), msg: error instanceof Error ? error.message : 'Error', type: 'error' }]);
            // The log is on another step, so the failure would go unnoticed.
            showError(error);
        } finally {
            setLoading(false);
        }
    };

    return { loading, foundDistrictsOSM, hideFoundDistricts, scanOSM, createDistrictsInDb, deleteDbDistrict, importBoundariesGeoJSON };
}
