import { expect, it } from 'vitest';
import type { TransformedDistrict } from '@/shared/types/district.types';
import { getAverageRating, getDistrictStats } from './districtRatings';
import { readScores } from './districtScores';

it('reads known scores in a fixed order and ignores damaged ones', () => {
  expect(readScores(null)).toEqual([]);
  expect(readScores([1])).toEqual([]);
  expect(readScores({ price: { score: null, facts: { house: 435500 } }, other: { score: 9 }, kids: 'x', transport: { score: 6.7, place: 14, of: 29, facts: { stop: 72, note: 'x' } } })).toEqual([
    { key: 'transport', score: 6.7, place: 14, of: 29, facts: { stop: 72 } },
    { key: 'price', score: null, place: null, of: null, facts: { house: 435500 } },
  ]);
});

it('the average of a card leaves out a score without data', () => {
  const district = { filterData: {}, scores: readScores({ transport: { score: 6 }, quiet: { score: 9 }, price: { score: null } }) } as unknown as TransformedDistrict;
  expect(getAverageRating(getDistrictStats(district))).toBe('7.5');
});
