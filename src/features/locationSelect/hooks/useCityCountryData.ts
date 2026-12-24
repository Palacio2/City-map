import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchCountries, fetchCitiesByCountry } from '../api/cityCountryApi';
import { createSelectOptions } from '../utils/selectOptions';
import { isList } from '../utils/isList';
import { rememberAnswer, savedAnswer } from '@/shared/utils/savedAnswer';
import type { Country, UseCityCountryDataReturn } from '../types';

export function useCityCountryData(selectedCountry: string): UseCityCountryDataReturn {
  const {
    data: countries = [],
    isLoading: isLoadingCountries,
    isError: isCountriesError,
  } = useQuery<Country[]>({
    queryKey: ['countries'],
    queryFn: rememberAnswer('countries', fetchCountries),
    placeholderData: () => savedAnswer('countries', isList<Country>),
    staleTime: 10 * 60 * 1000,
  });

  const {
    data: cities = [],
    isLoading: isLoadingCities,
    isError: isCitiesError,
  } = useQuery({
    queryKey: ['cities', selectedCountry],
    queryFn: () => fetchCitiesByCountry(selectedCountry),
    enabled: !!selectedCountry,
    staleTime: 5 * 60 * 1000,
  });

  const countryOptions = useMemo(() => {
    return createSelectOptions(countries);
  }, [countries]);

  const cityOptions = useMemo(() => {
    return createSelectOptions(
      cities.map((c) => ({ ...c, name: c.name || c.value }))
    );
  }, [cities]);

  return {
    countryOptions,
    cityOptions,
    isLoadingCountries,
    isLoadingCities,
    isCountriesError,
    isCitiesError,
  };
}
