export interface FavoritesContextType {
  /** The saved districts in the order they were added; their data is loaded by the favourites page only. */
  favoriteIds: string[];
  isLoading: boolean;
  hasError: boolean;
  reload: () => void;
  toggleFavorite: (id: string | number) => Promise<void>;
  isFavorite: (id: string | number) => boolean;
}
