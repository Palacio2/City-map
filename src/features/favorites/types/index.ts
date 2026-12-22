import type { TransformedDistrict } from '@/shared/utils/dataTransformers';

export type FavoriteTarget = Partial<TransformedDistrict> & { id: string | number };

export interface FavoritesContextType {
  favorites: TransformedDistrict[];
  isLoading: boolean;
  hasError: boolean;
  reload: () => void;
  toggleFavorite: (district: FavoriteTarget) => Promise<void>;
  isFavorite: (id: string | number) => boolean;
}

export interface FavoriteDistrictCardProps {
  readonly district: TransformedDistrict;
  readonly onClick: (d: TransformedDistrict) => void;
  readonly onCategoryClick: (d: TransformedDistrict, categoryKey: string) => void;
  readonly onRemove: (id: string | number) => void;
}

export interface CategoryScore {
  key: string;
  icon: string;
  rating: number;
}
