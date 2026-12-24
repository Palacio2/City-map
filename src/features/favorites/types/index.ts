import type { TransformedDistrict } from '@/shared/types/district.types';

export interface FavoritesContextType {
  /** The saved districts in the order they were added; their data is loaded by the favourites page only. */
  favoriteIds: string[];
  isLoading: boolean;
  hasError: boolean;
  reload: () => void;
  toggleFavorite: (id: string | number) => Promise<void>;
  isFavorite: (id: string | number) => boolean;
}

export interface FavoriteDistrictCardProps {
  readonly district: TransformedDistrict;
  readonly onClick: (d: TransformedDistrict) => void;
  readonly onCategoryClick: (d: TransformedDistrict, categoryKey: string) => void;
  readonly onRemove: (id: string | number) => void;
}
