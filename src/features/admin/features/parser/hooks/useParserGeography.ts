import { useEffect, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { adminGeoApi } from '@/features/admin/core/api/adminGeoApi';
import { useModals } from '@/features/admin/core/context/useModals';
import { geoQueryKeys } from '@/features/admin/features/manual-editor/config/geoQueryKeys';
import type { EntityItem } from '../types';

const EMPTY: EntityItem[] = [];

/** Lists are keyed by their parent, so a late response never shows under another city. */
export function useParserGeography(countryId?: string, cityId?: string) {
    const { t } = useTranslation('db');
    const { showAlert } = useModals();

    const { data: countries = EMPTY, error: countriesError } = useQuery({
        queryKey: geoQueryKeys.countries,
        queryFn: adminGeoApi.getCountries
    });
    const { data: cities = EMPTY, error: citiesError } = useQuery({
        queryKey: geoQueryKeys.cities(countryId),
        queryFn: () => adminGeoApi.getCities(countryId || ''),
        enabled: !!countryId,
        staleTime: 0
    });
    const { data: districts, error: districtsError } = useQuery({
        queryKey: geoQueryKeys.districts(cityId),
        queryFn: () => adminGeoApi.getDistricts(cityId || ''),
        enabled: !!cityId,
        staleTime: 0
    });

    useEffect(() => {
        const error = countriesError || citiesError || districtsError;
        if (error) showAlert(t('common.error'), error.message, 'error');
    }, [countriesError, citiesError, districtsError, showAlert, t]);

    const dbDistricts = useMemo(() => districts?.filter(d => d.is_available) ?? EMPTY, [districts]);

    return { countries, cities, dbDistricts, areDistrictsLoaded: districts !== undefined };
}
