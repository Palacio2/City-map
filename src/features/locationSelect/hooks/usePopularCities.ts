import { useQuery } from '@tanstack/react-query';
import { rememberAnswer, savedAnswer } from '@/shared/utils/savedAnswer';
import { fetchPopularCities } from '../api/cityCountryApi';
import type { PopularCityItem } from '../types';
import { isList } from '../utils/isList';

export function usePopularCities(selectedCountry?: string) {
  const name = `popular:${selectedCountry || 'all'}`;
  const {
    data: popularCities = [],
    isLoading: isLoadingPopular,
    isError,
  } = useQuery<PopularCityItem[]>({
    queryKey: ['popularCities', selectedCountry || 'all'],
    queryFn: rememberAnswer(name, () => fetchPopularCities(selectedCountry)),
    placeholderData: () => savedAnswer(name, isList<PopularCityItem>),
    staleTime: 5 * 60 * 1000,
  });

  return {
    popularCities,
    isLoadingPopular,
    isError,
  };
}
