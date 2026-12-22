import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { adminGeoApi } from '@/features/admin/core/api/adminGeoApi';
import { useAdmin } from '@/features/admin/core/context/useAdmin';
import { useModals } from '@/features/admin/core/context/useModals';
import { useActionGuard } from '@/features/admin/core/hooks/useActionGuard';
import { useDynamicFields } from '@/features/admin/core/hooks/useDynamicFields';
import { STORAGE_KEYS } from '@/shared/config/constants';
import { useStorageState } from '@/shared/hooks/useStorageState';
import { adminParserApi } from '../api/adminParserApi';
import { DEFAULT_PARSER_CONFIG, PARSER_STEPS } from '../config/parserDefaults';
import type { EntityItem, ParsedDistrictRowItem, ParserConfig } from '../types';
import { toSavePayload } from '../utils/parsedResults';
import { useParserLogic } from './useParserLogic';

export function useParserTab() {
    const { t } = useTranslation('db');
    const { showConfirm, showAlert } = useModals();
    const { fieldsConfig } = useDynamicFields();
    const { currentAdmin } = useAdmin();
    const { canDo, isSuperAdmin } = useActionGuard();

    const [pbfFile, setPbfFile] = useStorageState<string>(STORAGE_KEYS.PARSER_FILE, '', 'localStorage');
    const [country, setCountry] = useStorageState<EntityItem | null>(STORAGE_KEYS.PARSER_COUNTRY, null, 'localStorage');
    const [city, setCity] = useStorageState<EntityItem | null>(STORAGE_KEYS.PARSER_CITY, null, 'localStorage');
    const [region, setRegion] = useStorageState<string>(STORAGE_KEYS.PARSER_REGION, '', 'localStorage');
    const [selectedDistrictIds, setSelectedDistrictIds] = useStorageState<string[]>(STORAGE_KEYS.PARSER_SELECTED_DISTRICTS, [], 'localStorage');
    const [activeStep, setActiveStep] = useState<number>(PARSER_STEPS.location);
    const [parserConfig, setParserConfig] = useState<ParserConfig>(DEFAULT_PARSER_CONFIG);

    const logic = useParserLogic(country, city);
    const {
        cities, dbDistricts, areDistrictsLoaded, availableFiles, isParsing, loading,
        parsedData, setParsedData, runOfflineOsmParser, clearResults, clearLogs
    } = logic;
    const cityId = city?.id;

    const allowedCities = useMemo(() => {
        return isSuperAdmin ? cities : cities.filter(c => currentAdmin?.cities?.includes(c.id));
    }, [isSuperAdmin, cities, currentAdmin?.cities]);

    const selectedDistricts = useMemo(() => dbDistricts.filter(d => selectedDistrictIds.includes(d.id)), [dbDistricts, selectedDistrictIds]);

    useEffect(() => {
        if (!cityId) setActiveStep(PARSER_STEPS.location);
    }, [cityId]);

    // A newly opened city starts with every district selected. Later changes of the
    // list only drop deleted districts: deselecting everything is a valid choice.
    const preparedCityRef = useRef<string | null>(null);
    useEffect(() => {
        if (!cityId || !areDistrictsLoaded) return;
        const isNewCity = preparedCityRef.current !== cityId;
        if (dbDistricts.length > 0) preparedCityRef.current = cityId;
        setSelectedDistrictIds(prev => {
            const valid = prev.filter(id => dbDistricts.some(d => d.id === id));
            if (isNewCity && valid.length === 0) return dbDistricts.map(d => d.id);
            return valid.length === prev.length ? prev : valid;
        });
    }, [cityId, areDistrictsLoaded, dbDistricts, setSelectedDistrictIds]);

    // Also replaces a remembered file that is no longer on the server.
    useEffect(() => {
        if (availableFiles.length > 0 && !availableFiles.includes(pbfFile)) setPbfFile(availableFiles[0]);
    }, [availableFiles, pbfFile, setPbfFile]);

    const processedParsedData = useMemo(() => {
        return parsedData.map((row): ParsedDistrictRowItem => ({
            ...((row.parsed_data as Record<string, unknown>) || (row.data as Record<string, unknown>) || {}),
            ...row
        }));
    }, [parsedData]);

    const toggleSelectAll = useCallback((select: boolean) => {
        setSelectedDistrictIds(select ? dbDistricts.map(d => d.id) : []);
    }, [dbDistricts, setSelectedDistrictIds]);

    const toggleDistrictSelection = useCallback((id: string) => {
        setSelectedDistrictIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
    }, [setSelectedDistrictIds]);

    const handleResetAll = useCallback(() => {
        showConfirm(t('common.warning'), t('admin_parser.tab.confirm_reset'), async () => {
            setCity(null);
            setCountry(null);
            setRegion('');
            setPbfFile(availableFiles[0] || '');
            setSelectedDistrictIds([]);
            setActiveStep(PARSER_STEPS.location);
            setParserConfig(DEFAULT_PARSER_CONFIG);
            clearLogs();
            await clearResults();
        });
    }, [t, showConfirm, setCity, setCountry, setRegion, setPbfFile, availableFiles, setSelectedDistrictIds, clearLogs, clearResults]);

    const isStartDisabled = isParsing || loading || !city || selectedDistricts.length === 0 || !pbfFile || !canDo('parser.run_offline');

    const handleStartParser = useCallback((config: ParserConfig = parserConfig) => {
        setActiveStep(PARSER_STEPS.results);
        setParserConfig(config);
        runOfflineOsmParser({ cityName: city?.name, pbfFileName: pbfFile, districts: selectedDistricts, ...config });
    }, [city, pbfFile, selectedDistricts, parserConfig, runOfflineOsmParser]);

    const handleSave = useCallback(async (rows: ParsedDistrictRowItem[]) => {
        // Without the field list every metric would be dropped and then cleared as "saved".
        if (fieldsConfig.length === 0) {
            showAlert(t('common.error'), t('admin_parser.tab.save_error'), 'error');
            return;
        }
        try {
            const statusUpdates = rows
                .filter(row => row.is_available !== undefined)
                .map(row => adminGeoApi.updateDistrictStatus(row.district_id, !!row.is_available));
            await Promise.all([...statusUpdates, adminParserApi.saveParsedResults(rows.map(row => toSavePayload(row, fieldsConfig)))]);

            clearResults();
            showAlert(t('common.success'), t('admin_parser.tab.save_success'), 'success');
        } catch (e: unknown) {
            const msg = e instanceof Error ? e.message : 'Error';
            showAlert(t('common.error'), `${t('admin_parser.tab.save_error')} ${msg}`, 'error');
        }
    }, [fieldsConfig, clearResults, showAlert, t]);

    const handleEditRow = useCallback((districtId: string, key: string, value: unknown) => {
        setParsedData(prev => prev.map(item => item.district_id === districtId ? { ...item, [key]: value } : item));
    }, [setParsedData]);

    return {
        t, logic, pbfFile, setPbfFile, country, setCountry, city, setCity, region, setRegion,
        selectedDistrictIds, selectedDistricts, activeStep, setActiveStep, allowedCities, isStartDisabled,
        processedParsedData, toggleSelectAll, toggleDistrictSelection, handleResetAll, handleStartParser,
        handleSave, handleEditRow
    };
}
