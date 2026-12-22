import { useContext } from 'react';
import type { FavoritesContextType } from '../types';
import { FavoritesContext } from './FavoritesContext';

export const useFavorites = (): FavoritesContextType => {
  const ctx = useContext(FavoritesContext);
  if (!ctx) {
    throw new Error('useFavorites must be used within a FavoritesProvider');
  }
  return ctx;
};
