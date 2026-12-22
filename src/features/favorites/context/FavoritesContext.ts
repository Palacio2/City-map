import { createContext } from 'react';
import type { FavoritesContextType } from '../types';

export const FavoritesContext = createContext<FavoritesContextType | null>(null);

// Compatibility for imports outside this feature.
export { FavoritesProvider } from './FavoritesProvider';
export { useFavorites } from './useFavorites';
