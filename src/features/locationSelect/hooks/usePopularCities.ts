import { useQuery } from '@tanstack/react-query';
import { fetchPopularCities } from '../api/cityCountryApi';

export function usePopularCities(selectedCountry?: string) {
  const {
    data: popularCities = [],
    isLoading: isLoadingPopular,
    isError,
  } = useQuery({
    queryKey: ['popularCities', selectedCountry || 'all'],
    queryFn: () => fetchPopularCities(selectedCountry),
    staleTime: 5 * 60 * 1000,
  });

  return {
    popularCities,
    isLoadingPopular,
    isError,
  };
}
