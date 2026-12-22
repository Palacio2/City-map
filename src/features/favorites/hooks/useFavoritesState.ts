import { useCallback, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/features/auth/context/useAuth';
import { useSubscription } from '@/features/subscription/context/useSubscription';
import { useFiltersConfig } from '@/shared/hooks/useFiltersConfig';
import { transformDistrictsForDisplay } from '@/shared/utils/dataTransformers';
import { type TransformedDistrict } from '@/shared/types/district.types';
import { favoritesApi } from '../api/favoritesApi';
import type { FavoritesContextType, FavoriteTarget } from '../types';

const FAVORITES_KEY = ['favorites'];
const TOGGLE_KEY = ['toggleFavorite'];
const NO_FAVORITES: TransformedDistrict[] = [];

interface ToggleVariables {
  district: FavoriteTarget;
  action: 'add' | 'remove';
}

const without = (list: TransformedDistrict[], id: string | number) => list.filter(f => f.id !== id);

export function useFavoritesState(): FavoritesContextType {
  const { config, error: configError } = useFiltersConfig();
  const { isFree, isRealtor } = useSubscription();
  const { isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const queryKey = useMemo(() => [...FAVORITES_KEY, isFree, isRealtor], [isFree, isRealtor]);

  const { data, error, refetch } = useQuery({
    queryKey,
    queryFn: async () => transformDistrictsForDisplay(await favoritesApi.getFavorites(), config, { isFree, isRealtor }),
    enabled: isAuthenticated && !!config,
    staleTime: 5 * 60 * 1000,
  });
  const favorites = data ?? NO_FAVORITES;
  const hasError = isAuthenticated && !data && !!(error || (!config && configError));

  const { mutateAsync } = useMutation({
    mutationKey: TOGGLE_KEY,
    // Quick repeated clicks must reach the server in the order they were made.
    scope: { id: 'favorites' },
    mutationFn: ({ district, action }: ToggleVariables) =>
      action === 'remove' ? favoritesApi.removeFavorite(district.id) : favoritesApi.addFavorite(district.id),
    onMutate: async ({ district, action }) => {
      await queryClient.cancelQueries({ queryKey: FAVORITES_KEY });
      const list = queryClient.getQueryData<TransformedDistrict[]>(queryKey) ?? [];
      const index = list.findIndex(f => f.id === district.id);
      const next = without(list, district.id);
      if (action === 'add') next.push({ ...district, addedAt: new Date().toISOString() } as unknown as TransformedDistrict);
      queryClient.setQueryData(queryKey, next);
      return { queryKey, index, removed: list[index] };
    },
    onError: (_err, { district, action }, context) => {
      if (!context) return;
      // Undo only this district: other toggles may have succeeded meanwhile.
      queryClient.setQueryData<TransformedDistrict[]>(context.queryKey, (list = []) => {
        const next = without(list, district.id);
        if (action === 'remove' && context.removed) next.splice(context.index, 0, context.removed);
        return next;
      });
    },
    onSettled: () => {
      // An earlier refetch would overwrite toggles that are still waiting.
      if (queryClient.isMutating({ mutationKey: TOGGLE_KEY }) === 1) {
        void queryClient.invalidateQueries({ queryKey: FAVORITES_KEY });
      }
    },
  });

  const toggleFavorite = useCallback(async (district: FavoriteTarget) => {
    // Decide now, from the current list: a later render would see the optimistic one.
    const current = queryClient.getQueryData<TransformedDistrict[]>(queryKey) ?? [];
    await mutateAsync({ district, action: current.some(f => f.id === district.id) ? 'remove' : 'add' });
  }, [queryClient, queryKey, mutateAsync]);

  const isFavorite = useCallback(
    (id: string | number) => favorites.some(f => f.id === id || f.district_id === id),
    [favorites],
  );

  const reload = useCallback(() => {
    if (config) void refetch();
    else void queryClient.invalidateQueries({ queryKey: ['filtersConfig'] });
  }, [config, refetch, queryClient]);

  // The list also waits for the filters configuration, not only for its own request.
  const isLoading = isAuthenticated && !data && !hasError;

  return useMemo(
    () => ({ favorites, isLoading, hasError, reload, toggleFavorite, isFavorite }),
    [favorites, isLoading, hasError, reload, toggleFavorite, isFavorite],
  );
}
