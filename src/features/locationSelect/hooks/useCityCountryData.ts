import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchCountries, fetchCitiesByCountry } from '../api/cityCountryApi';
import { createSelectOptions } from '../utils/selectOptions';
import type { UseCityCountryDataReturn } from '../types';

export function useCityCountryData(selectedCountry: string): UseCityCountryDataReturn {
  const {
    data: countries = [],
    isLoading: isLoadingCountries,
    isError: isCountriesError,
  } = useQuery({
    queryKey: ['countries'],
    queryFn: fetchCountries,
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
