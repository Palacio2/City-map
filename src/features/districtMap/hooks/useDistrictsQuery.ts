import { useCallback } from 'react';
import { queryOptions, useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchDistrictSearch } from '@/shared/api/districtsApi';
import { transformDistrictsForDisplay } from '@/shared/utils/dataTransformers';
import { useFiltersConfig } from '@/shared/hooks/useFiltersConfig';
import { useSubscription } from '@/features/subscription/context/useSubscription';
import type { Filters, FilterValue } from '@/features/filters/types';
import { toSearchFilters } from '../utils/searchFilters';

type RawDistrictSearch = Awaited<ReturnType<typeof fetchDistrictSearch>>;

const districtsQuery = (country: string, city: string, plan: { isFree: boolean; isRealtor: boolean }, searchFilters: Record<string, FilterValue>) => queryOptions({
  queryKey: ['districts', country, city, plan.isFree, plan.isRealtor, searchFilters],
  queryFn: ({ signal }) => fetchDistrictSearch(country, city, searchFilters, signal),
  staleTime: 15 * 60 * 1000,
  gcTime: 30 * 60 * 1000,
  retry: 1,
});

/** Asks for the districts of a city as soon as the person reaches for it. */
export const usePrefetchDistricts = () => {
  const queryClient = useQueryClient();
  const { isFree, isRealtor, isLoading } = useSubscription();
  // The map needs the settings of the filters as well.
  useFiltersConfig();

  return useCallback((country: string, city: string) => {
    if (country && city && !isLoading) void queryClient.prefetchQuery(districtsQuery(country, city, { isFree, isRealtor }, {}));
  }, [queryClient, isFree, isRealtor, isLoading]);
};

export const useDistrictsQuery = (country: string | undefined, city: string | undefined, filters: Filters) => {
  const queryClient = useQueryClient();
  const { config, error: configError } = useFiltersConfig();
  const { isFree, isRealtor, isLoading: isPlanLoading } = useSubscription();
  const searchFilters = toSearchFilters(filters, config);

  // The cache holds the raw response, so a changed field config re-applies permissions without a refetch.
  const select = useCallback((data: RawDistrictSearch) => ({
    ...data, districts: transformDistrictsForDisplay(data.districts, config, { isFree, isRealtor }),
  }), [config, isFree, isRealtor]);

  const { data, isPending, error, refetch: refetchDistricts } = useQuery({
    ...districtsQuery(country!, city!, { isFree, isRealtor }, searchFilters),
    select,
    // An unknown plan is not a free one: a paying user would load the city twice.
    enabled: !!country && !!city && !!config && !isPlanLoading,
    // While a filter is applied the former list of the same city stays on the screen.
    placeholderData: (previous, query) => query && [country, city, isFree, isRealtor].every((part, index) => query.queryKey[index + 1] === part)
      ? previous : undefined,
  });

  // The search waits for the config: a failed config is an error, not an empty city.
  const blockingConfigError = config ? null : configError;
  const refetch = () => blockingConfigError
    ? queryClient.refetchQueries({ queryKey: ['filtersConfig'] })
    : refetchDistricts();

  return {
    data,
    isLoading: isPending && !blockingConfigError,
    error: blockingConfigError ?? error,
    refetch,
  };
};
