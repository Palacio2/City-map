import { useState, useEffect, useCallback, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { adminGeoApi } from '@/features/admin/core/api/adminGeoApi';
import { useDynamicFields } from '@/features/admin/core/hooks/useDynamicFields';
import { useModals } from '@/features/admin/core/context/useModals';
import type { GeoFeatureData } from '@/features/admin/core/types/geo.types';
import { loadCityMapData } from '../api/cityMapDataApi';
import type { MapCityOption, MapLayer } from '../types';

const EMPTY_CITIES: MapCityOption[] = [];
const EMPTY_MAP_DATA: GeoFeatureData[] = [];

export function useMapTab() {
    const { t } = useTranslation('db');
    const { fieldsConfig } = useDynamicFields();
    const { showAlert } = useModals();

    const [selectedCountry, setSelectedCountry] = useState('');
    const [selectedCity, setSelectedCity] = useState('');
    const [activeLayer, setActiveLayer] = useState<MapLayer>('polygons');

    const { data: cities = EMPTY_CITIES, error: citiesError } = useQuery({
        queryKey: ['admin', 'mapCities'],
        queryFn: async () => (await adminGeoApi.getCitiesList(true))?.cities || [],
        staleTime: 0
    });

    // Always read fresh boundaries: they are edited in other admin sections.
    const { data: mapData = EMPTY_MAP_DATA, error: mapError, isFetching: loadingMap, refetch } = useQuery({
        queryKey: ['admin', 'mapData', selectedCity],
        queryFn: () => loadCityMapData(selectedCity),
        enabled: !!selectedCity,
        staleTime: 0,
        gcTime: 0
    });

    useEffect(() => {
        const error = mapError || citiesError;
        if (error) showAlert(t('common.error'), error.message, 'error');
    }, [mapError, citiesError, showAlert, t]);

    const getLabelForKey = useCallback((key: string) => {
        return fieldsConfig.find(f => f.key === key || f.key === `${key}_count`)?.label || key;
    }, [fieldsConfig]);

    const fetchMapData = useCallback(() => { void refetch(); }, [refetch]);

    const resetFilters = useCallback(() => {
        setSelectedCountry('');
        setSelectedCity('');
        setActiveLayer('polygons');
    }, []);

    const countries = useMemo(() => {
        return [...new Set(cities.map(c => c.countryName).filter((name): name is string => Boolean(name)))];
    }, [cities]);

    const filteredCities = useMemo(() => {
        return selectedCountry ? cities.filter(c => c.countryName === selectedCountry) : cities;
    }, [cities, selectedCountry]);

    return {
        t, fieldsConfig, countries, cities: filteredCities, selectedCountry, setSelectedCountry,
        selectedCity, setSelectedCity, mapData, loadingMap, activeLayer, setActiveLayer,
        getLabelForKey, fetchMapData, resetFilters
    };
}

export type MapTabLogic = ReturnType<typeof useMapTab>;
