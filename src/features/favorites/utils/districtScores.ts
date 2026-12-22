import type { TransformedDistrict } from '@/shared/utils/dataTransformers';
import type { CategoryScore } from '../types';

export function getCategoryScores(filterData?: TransformedDistrict['filterData']): CategoryScore[] {
  if (!filterData) return [];
  return Object.entries(filterData).flatMap(([categoryKey, category]) =>
    categoryKey !== 'general' && category && 'rating' in category
      ? [{ key: category.key, icon: category.icon || '', rating: Number(category.rating) || 0 }]
      : []);
}

export function getAverageScore(scores: CategoryScore[]): string | null {
  if (!scores.length) return null;
  return (scores.reduce((sum, s) => sum + s.rating, 0) / scores.length).toFixed(1);
}

export function getScoreTextClass(score: number): string {
  if (score >= 8.0) return 'text-teal-700';
  if (score >= 5.5) return 'text-amber-700';
  return 'text-rose-700';
}
