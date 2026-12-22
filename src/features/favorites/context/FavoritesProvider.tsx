import type { ReactNode } from 'react';
import { useFavoritesState } from '../hooks/useFavoritesState';
import { FavoritesContext } from './FavoritesContext';

export function FavoritesProvider({ children }: { readonly children: ReactNode }) {
  return <FavoritesContext.Provider value={useFavoritesState()}>{children}</FavoritesContext.Provider>;
}
