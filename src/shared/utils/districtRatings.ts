import { HIDDEN_RATINGS } from '@shared/siteConfig';
import type { TransformedCategory, TransformedFilterData } from '@/shared/types/district.types';

export type CardStat = Pick<TransformedCategory, 'key' | 'icon' | 'rating'>;

/** Categories with a known rating. The transformer stores a missing or restricted rating as 0. */
export const getCardStats = (filterData?: TransformedFilterData | null): CardStat[] =>
  Object.entries(filterData ?? {}).flatMap(([key, category]) =>
    key !== 'general' && category && 'rating' in category && category.rating > 0
      ? [{ key: category.key, icon: category.icon, rating: category.rating }]
      : []
  );

/** Every category whose rating is not hidden, the best first; one without a rating comes last with 0. */
export const getAllCategoryStats = (filterData?: TransformedFilterData | null): CardStat[] =>
  Object.entries(filterData ?? {}).flatMap(([key, category]) =>
    key !== 'general' && category && 'rating' in category && !HIDDEN_RATINGS.includes(category.key)
      ? [{ key: category.key, icon: category.icon, rating: category.rating }]
      : []
  ).sort((a, b) => b.rating - a.rating);

export const getAverageRating = (stats: CardStat[]): string | null =>
  stats.length ? (stats.reduce((sum, stat) => sum + stat.rating, 0) / stats.length).toFixed(1) : null;

export const getRatingTextClass = (rating: number): string => {
  if (rating >= 8) return 'text-teal-700 dark:text-teal-300';
  if (rating >= 5.5) return 'text-amber-700 dark:text-amber-300';
  return 'text-rose-700 dark:text-rose-300';
};
