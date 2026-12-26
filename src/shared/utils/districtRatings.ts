import { HIDDEN_RATINGS } from '@shared/siteConfig';
import type { DistrictScore, TransformedCategory, TransformedDistrict, TransformedFilterData } from '@/shared/types/district.types';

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

const knownScores = (scores: DistrictScore[]) => scores.filter((item): item is DistrictScore & { score: number } => item.score !== null);

/** What a card shows: the new scores where they exist, otherwise the ratings of the categories. */
export const getDistrictStats = ({ scores = [], filterData }: Pick<TransformedDistrict, 'scores' | 'filterData'>): CardStat[] =>
  scores.length ? knownScores(scores).map(({ key, score }) => ({ key, icon: '', rating: score })) : getCardStats(filterData);

export const getAverageRating = (stats: Pick<CardStat, 'rating'>[]): string | null =>
  stats.length ? (stats.reduce((sum, stat) => sum + stat.rating, 0) / stats.length).toFixed(1) : null;

export const getRatingTextClass = (rating: number): string => {
  if (rating >= 8) return 'text-teal-700 dark:text-teal-300';
  if (rating >= 5.5) return 'text-amber-700 dark:text-amber-300';
  return 'text-rose-700 dark:text-rose-300';
};
