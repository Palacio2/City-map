import { useMemo } from 'react';
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query';
import { useSubscription } from '@/features/subscription/context/useSubscription';
import { fetchDistrictsByIds } from '@/shared/api/districtsApi';
import { useFiltersConfig } from '@/shared/hooks/useFiltersConfig';
import { transformDistrictsForDisplay } from '@/shared/utils/dataTransformers';
import { useFavorites } from '../context/useFavorites';

/** The data of the saved districts, for the favourites page. */
export function useFavoriteDistricts() {
  const { favoriteIds, isLoading: isListLoading, hasError: listFailed, reload: reloadList } = useFavorites();
  const { config, error: configError } = useFiltersConfig();
  const { isGuest, isRealtor, isLoading: isPlanLoading } = useSubscription();
  const queryClient = useQueryClient();

  const { data, error, refetch } = useQuery({
    queryKey: ['favoriteDistricts', isGuest, isRealtor, favoriteIds],
    queryFn: () => fetchDistrictsByIds(favoriteIds),
    enabled: favoriteIds.length > 0 && !isPlanLoading,
    placeholderData: keepPreviousData,
    staleTime: 5 * 60 * 1000,
  });

  const favorites = useMemo(() => {
    const byId = new Map(transformDistrictsForDisplay(data ?? [], config, { isGuest, isRealtor }).map(item => [String(item.id), item]));
    // A removed district disappears at once, before the shorter list is loaded. A hidden one has no data.
    return favoriteIds.flatMap(id => byId.get(id) ?? []);
  }, [data, config, favoriteIds, isGuest, isRealtor]);

  const hasError = listFailed || (favoriteIds.length > 0 && ((!data && !!error) || (!config && !!configError)));
  const reload = () => {
    if (listFailed) reloadList();
    else if (!config) void queryClient.invalidateQueries({ queryKey: ['filtersConfig'] });
    else void refetch();
  };

  return {
    favorites, hasError, reload,
    isLoading: !hasError && (isListLoading || (favoriteIds.length > 0 && (!data || !config))),
  };
}
