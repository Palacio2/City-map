import { useCallback, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/features/auth/context/useAuth';
import { favoritesApi } from '../api/favoritesApi';
import type { FavoritesContextType } from '../types';

const FAVORITES_KEY = ['favorites'];
const TOGGLE_KEY = ['toggleFavorite'];
const NO_FAVORITES: string[] = [];

interface ToggleVariables {
  id: string;
  action: 'add' | 'remove';
}

const without = (list: string[], id: string) => list.filter(item => item !== id);

export function useFavoritesState(): FavoritesContextType {
  const { isAuthenticated } = useAuth();
  const queryClient = useQueryClient();

  const { data, error, refetch } = useQuery({
    queryKey: FAVORITES_KEY,
    queryFn: favoritesApi.getFavoriteIds,
    enabled: isAuthenticated,
    staleTime: 5 * 60 * 1000,
  });
  const favoriteIds = data ?? NO_FAVORITES;
  const hasError = isAuthenticated && !data && !!error;

  const { mutateAsync } = useMutation({
    mutationKey: TOGGLE_KEY,
    // Quick repeated clicks must reach the server in the order they were made.
    scope: { id: 'favorites' },
    mutationFn: ({ id, action }: ToggleVariables) =>
      action === 'remove' ? favoritesApi.removeFavorite(id) : favoritesApi.addFavorite(id),
    onMutate: async ({ id, action }) => {
      await queryClient.cancelQueries({ queryKey: FAVORITES_KEY });
      const list = queryClient.getQueryData<string[]>(FAVORITES_KEY) ?? [];
      const next = without(list, id);
      if (action === 'add') next.push(id);
      queryClient.setQueryData(FAVORITES_KEY, next);
      return { index: list.indexOf(id) };
    },
    onError: (_err, { id, action }, context) => {
      if (!context) return;
      // Undo only this district: other toggles may have succeeded meanwhile.
      queryClient.setQueryData<string[]>(FAVORITES_KEY, (list = []) => {
        const next = without(list, id);
        if (action === 'remove' && context.index >= 0) next.splice(context.index, 0, id);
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

  const toggleFavorite = useCallback(async (districtId: string | number) => {
    const id = String(districtId);
    // Decide now, from the current list: a later render would see the optimistic one.
    const current = queryClient.getQueryData<string[]>(FAVORITES_KEY) ?? [];
    await mutateAsync({ id, action: current.includes(id) ? 'remove' : 'add' });
  }, [queryClient, mutateAsync]);

  const isFavorite = useCallback((id: string | number) => favoriteIds.includes(String(id)), [favoriteIds]);
  const reload = useCallback(() => { void refetch(); }, [refetch]);
  const isLoading = isAuthenticated && !data && !hasError;

  return useMemo(
    () => ({ favoriteIds, isLoading, hasError, reload, toggleFavorite, isFavorite }),
    [favoriteIds, isLoading, hasError, reload, toggleFavorite, isFavorite],
  );
}
