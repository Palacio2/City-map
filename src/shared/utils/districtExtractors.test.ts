import { expect, it } from 'vitest';
import { extractBaseVal, extractRating } from './districtExtractors';

it.each([
  [{ district_filter_data: [{ population: 5 }] }, 5],
  [{ district_filter_data: { pop: '7' } }, 7],
  [{ district_data: { population: 0 } }, 0],
  [{ population: 9 }, 9],
  [{ filterData: { general: { fields: { population: { value: 3 } } } } }, 3],
  [{ district_filter_data: [] }, null],
  [null, null],
  ['text', null],
])('reads the population from %j', (district, expected) => {
  expect(extractBaseVal(district, 'population')).toBe(expected);
});

it.each([
  [{ district_filter_data: { medicine_rating: 7.5 } }, 7.5],
  // Zero means that nobody has rated the category.
  [{ district_filter_data: { medicine_rating: 0 } }, null],
  [{ filterData: { medicine: { rating: 6 }, transport: { rating: 9 } } }, 6],
  [{ filterData: { transport: { rating: 9 } } }, null],
])('reads the rating of a category from %j', (district, expected) => {
  expect(extractRating(district, 'medicine')).toBe(expected);
});
