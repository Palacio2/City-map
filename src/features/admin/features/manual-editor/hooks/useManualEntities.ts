import { useEffect, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { adminGeoApi } from '@/features/admin/core/api/adminGeoApi';
import { geoQueryKeys } from '../config/geoQueryKeys';
import { useModals } from '@/features/admin/core/context/useModals';
import type { Entity, ManualSidebarProps } from '../types';

const EMPTY_ARRAY: Entity[] = [];

/** Once the list is loaded, replaces an entity known only by its URL id with the full one. */
function useResolveInitial(items: Entity[], initialId: string | null | undefined, selected: Entity | null, select: (item: Entity) => void) {
    const isResolved = useRef(false);
    useEffect(() => {
        if (isResolved.current || !initialId || items.length === 0) return;
        const found = items.find(item => item.id === initialId);
        if (found && (!selected || selected.name === '...')) select(found);
        isResolved.current = true;
    }, [items, initialId, selected, select]);
}

export function useManualEntities(props: ManualSidebarProps) {
    const { selectedCountry, selectedCity, selectedDistrict, setSelectedCountry, setSelectedCity, setSelectedDistrict } = props;
    const { t } = useTranslation('db');
    const { showAlert } = useModals();

    const { data: countries = EMPTY_ARRAY, error: countriesError } = useQuery({
        queryKey: geoQueryKeys.countries,
        queryFn: adminGeoApi.getCountries
    });
    const { data: cities = EMPTY_ARRAY, error: citiesError } = useQuery({
        queryKey: geoQueryKeys.cities(selectedCountry?.id),
        queryFn: () => adminGeoApi.getCities(selectedCountry?.id || ''),
        enabled: !!selectedCountry
    });
    const { data: districts = EMPTY_ARRAY, error: districtsError } = useQuery({
        queryKey: geoQueryKeys.districts(selectedCity?.id),
        queryFn: () => adminGeoApi.getDistricts(selectedCity?.id || ''),
        enabled: !!selectedCity
    });

    useEffect(() => {
        const error = countriesError || citiesError || districtsError;
        if (error) showAlert(t('common.error'), error.message, 'error');
    }, [countriesError, citiesError, districtsError, showAlert, t]);

    useResolveInitial(countries, props.initialCountryId, selectedCountry, setSelectedCountry);
    useResolveInitial(cities, props.initialCityId, selectedCity, setSelectedCity);
    useResolveInitial(districts, props.initialDistrictId, selectedDistrict, setSelectedDistrict);

    return { countries, cities, districts };
}
