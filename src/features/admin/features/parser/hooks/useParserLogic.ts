
import { useState, useEffect, useRef, useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import { adminGeoApi } from '@/features/admin/core/api/adminGeoApi';

import { adminParserApi } from '../api/adminParserApi';
import { useTranslation } from 'react-i18next';
import { useModals } from '@/features/admin/core/context/ModalContext';
import { useActionLogger } from '@/features/admin/core/hooks/useActionLogger';
import { EntityItem, LogEntry, ParsedDistrictRowItem } from '../types';

export const useParserLogic = () => {
    const { t, i18n } = useTranslation('db');
    const { showConfirm, showAlert } = useModals();
    const { withLogging } = useActionLogger();
    const [loading, setLoading] = useState(false);
    const [isParsing, setIsParsing] = useState(false);
    const [logs, setLogs] = useState<LogEntry[]>([]);
    const [cities, setCities] = useState<EntityItem[]>([]);
    const [dbDistricts, setDbDistricts] = useState<EntityItem[]>([]);
    const [foundDistrictsOSM, setFoundDistrictsOSM] = useState<{name: string; [key: string]: unknown}[]>([]);
    const [parsedData, setParsedData] = useState<ParsedDistrictRowItem[]>([]);
    const [showResults, setShowResults] = useState(false);
    const prevLogContentRef = useRef("");

    const { data: countries = [] } = useQuery({
        queryKey: ['countries'],
        queryFn: async () => {
            return await adminGeoApi.getCountries();
        }
    });

    const { data: availableFiles = [], refetch: loadAvailableFiles } = useQuery({
        queryKey: ['pbfFiles'],
        queryFn: () => adminParserApi.getPbfFiles()
    });

    const { data: pollData } = useQuery({
        queryKey: ['parserStatusPoll'],
        queryFn: async () => {
            const [text, status] = await Promise.all([
                adminParserApi.getCurrentLog().catch(() => ""),
                adminParserApi.getStatus().catch(() => ({ isParsing: false }))
            ]);
            let newResults = null;
            // Fetch results ONLY if we were parsing and now it finished
            if (!status.isParsing && isParsing) {
                newResults = await adminParserApi.getPendingResults().catch(() => null);
            }
            return { text, status, newResults };
        },
        refetchInterval: isParsing ? 2000 : 10000, // Poll every 2s when parsing, otherwise every 10s to stay synced
        refetchIntervalInBackground: true,
        refetchOnWindowFocus: true
    });

    // Synchronize React state with query data cleanly
    useEffect(() => {
        if (!pollData) return;
        const { text, status, newResults } = pollData;

        if (text && text !== prevLogContentRef.current) {
            prevLogContentRef.current = text;
            const parsedLogs = text.split('\n').filter(Boolean).map((line: string, i: number): LogEntry => {
                const match = line.match(/^\[(.*?)\] (.*)/);
                return match ? { id: i, time: match[1], msg: match[2], type: 'info' } : { id: i, time: '', msg: line, type: 'info' };
            });
            setLogs(parsedLogs.reverse());
        }

        setIsParsing((prevIsParsing) => {
            if (!status.isParsing && prevIsParsing) {
                if (newResults && newResults.length > 0) {
                    setParsedData(newResults);
                    setShowResults(true);
                }
                return false;
            } else if (status.isParsing && !prevIsParsing) {
                return true;
            }
            return prevIsParsing;
        });
    }, [pollData]);

    useEffect(() => {
        const init = async () => {
            const status = await adminParserApi.getStatus();
            if (status.isParsing) {
                setIsParsing(true);
            } else {
                const results = await adminParserApi.getPendingResults();
                if (results && results.length > 0) {
                    setParsedData(results);
                    setShowResults(true);
                }
            }
        };
        init();
    }, []);

    const loadCities = useCallback(async (countryId: string) => {
        if (!countryId) return setCities([]);
        try {
            const citiesData = await adminGeoApi.getCities(countryId);
            setCities(citiesData as EntityItem[]);
        } catch (e: unknown) {
            const msg = e instanceof Error ? e.message : 'Error analyzing OSM data';
            showAlert(t('common.error'), msg, 'error');
        }
    }, [showAlert, t]);

    const fetchDbDistricts = useCallback(async (cityId: string) => {
        if (!cityId) return;
        try {
            const districts = await adminGeoApi.getDistricts(cityId);
            setDbDistricts(districts ? (districts as EntityItem[]).filter((d) => d.is_available) : []);
        } catch (err) { console.error('Error caught in empty catch block:', err); }
    }, []);

    const scanOSM = useCallback(async (cityName: string) => {
        setLoading(true);
        try {
            const res = await adminParserApi.findDistrictsOSM(cityName);
            setFoundDistrictsOSM(res.districts || []);
        } catch {
            showAlert(t('common.error'), t('admin_parser.errors.scan_osm'), 'error');
        } finally {
            setLoading(false);
        }
    }, [showAlert, t]);

    const createDistrictsInDb = useCallback(async (districtObjects: {name: string}[], cityId: string) => {
        setLoading(true);
        try {
            const names = districtObjects.map(d => typeof d === 'string' ? d : d.name);
            await withLogging('create_districts_from_osm', () => adminGeoApi.createDistricts(cityId, names as string[]), { cityId, names });
            await fetchDbDistricts(cityId);
            setFoundDistrictsOSM(prev => prev.filter(d => !names.includes(typeof d === 'string' ? d : d.name)));
        } catch {
            showAlert(t('common.error'), t('admin_parser.errors.create_districts'), 'error');
        } finally {
            setLoading(false);
        }
    }, [fetchDbDistricts, showAlert, t, withLogging]);

    const deleteDbDistrict = useCallback(async (id: string, cityId: string) => {
        showConfirm(t('parserLogic.deleteWarningTitle'), t('parserLogic.deleteWarningMessage'), async () => {
            try {
                await withLogging('delete_district', () => adminGeoApi.deleteDistrict(id), { id });
                await fetchDbDistricts(cityId);
            } catch (e: unknown) {
                const msg = e instanceof Error ? e.message : 'Error creating districts';
                showAlert(t('common.error'), msg, 'error');
            }
        });
    }, [fetchDbDistricts, showConfirm, showAlert, t, withLogging]);

    const clearLogs = useCallback(() => {
        setLogs([]);
        prevLogContentRef.current = "";
    }, []);

    const runOfflineOsmParser = useCallback(async (config: Record<string, unknown>) => {
        setLoading(true);
        setShowResults(false);
        clearLogs();
        try {
            await adminParserApi.deletePendingResults();
            await adminParserApi.runOfflineParser(config);
            setIsParsing(true);
        } catch (e: unknown) {
            const msg = e instanceof Error ? e.message : 'Unknown error';
            setLogs([{ id: Date.now(), msg: `${t('admin_parser.errors.start_parser')}: ${msg}`, type: 'error' }]);
            showAlert(t('common.error'), t('admin_parser.errors.start_parser'), 'error');
        } finally {
            setLoading(false);
        }
    }, [clearLogs, showAlert, t]);

    const importBoundariesGeoJSON = useCallback(async (file: File, cityId: string) => {
        setLoading(true);
        clearLogs();
        try {
            const text = await file.text();
            const geoJsonData = JSON.parse(text);
            const features = geoJsonData.features
                .filter((f: { properties?: { name?: string } }) => f.properties?.name)
                .map((f: { properties?: { name?: string } }) => ({ name: f.properties?.name, geojson: f }));
            
            const result = await withLogging('import_geojson_boundaries', () => adminGeoApi.importGeoJson(cityId, features), { cityId, count: features.length }) as { count: number };
            
            setLogs([{
                id: Date.now(),
                time: new Date().toLocaleTimeString(i18n.language === 'uk' ? 'uk-UA' : 'pl-PL', { hour12: false }),
                msg: t('parserLogic.importComplete', { count: result.count }),
                type: 'info'
            }]);
            await fetchDbDistricts(cityId);
        } catch (e: unknown) {
            const msg = e instanceof Error ? e.message : 'Error';
            setLogs([{ id: Date.now(), msg, type: 'error' }]);
        } finally {
            setLoading(false);
        }
    }, [clearLogs, fetchDbDistricts, t, i18n.language, withLogging]);

    const removeParsedItem = useCallback((districtId: string) => {
        setParsedData(prev => {
            const newData = prev.filter(item => item.district_id !== districtId);
            adminParserApi.updatePending(newData).catch(() => {});
            if (newData.length === 0) setShowResults(false);
            return newData;
        });
    }, []);

    const clearAllData = useCallback(async () => {
        showConfirm(t('parserLogic.resetConfirmTitle'), t('parserLogic.resetConfirmMessage'), async () => {
            setParsedData([]);
            setShowResults(false);
            clearLogs();
            await adminParserApi.deletePendingResults().catch(() => {});
        });
    }, [clearLogs, showConfirm, t]);

    const clearResultsSilent = useCallback(async () => {
        setParsedData([]);
        setShowResults(false);
        await adminParserApi.deletePendingResults().catch(() => {});
    }, []);

    const downloadLogs = useCallback(async () => {
        try {
            const text = await adminParserApi.getCurrentLog();
            const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `parser_log_${new Date().toISOString().slice(0, 10)}.txt`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            window.URL.revokeObjectURL(url);
        } catch {
            showAlert(t('common.error'), t('admin_parser.errors.download_logs'), 'error');
        }
    }, [showAlert, t]);

    return {
        loading, isParsing, logs, availableFiles, countries, cities, dbDistricts, foundDistrictsOSM, parsedData, showResults,
        loadCities, fetchDbDistricts, deleteDbDistrict, scanOSM, createDistrictsInDb, runOfflineOsmParser, importBoundariesGeoJSON,
        removeParsedItem, clearAllData, clearLogs, downloadLogs, setParsedData, setFoundDistrictsOSM, loadAvailableFiles,
        clearResultsSilent
    };
};
