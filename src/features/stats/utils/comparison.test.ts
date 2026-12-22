import { expect, it } from 'vitest';
import type { TransformedDistrict } from '@/shared/types/district.types';
import { getBestValue } from './comparison';

const district = (fields: Record<string, unknown>, country = 'Poland') => ({
  country,
  filterData: { safety: { fields: Object.fromEntries(Object.entries(fields).map(([key, value]) => [key, { value }])) } },
}) as unknown as TransformedDistrict;
const row = (code: string) => `filterData.safety.fields.${code}.value`;

it.each(['crime_level', 'unemployment_rate', 'utilities_cost_per_sqm'])('marks the lowest %s as best', code => {
  expect(getBestValue(row(code), [district({ [code]: 7 }), district({ [code]: 2 })])).toBe(2);
});

it('marks the highest school count and the lowest price as best', () => {
  const districts = [district({ schools_count: 3, average_sale_price_sqm: 9000 }), district({ schools_count: 8, average_sale_price_sqm: 12000 })];
  expect(getBestValue(row('schools_count'), districts)).toBe(8);
  expect(getBestValue('average_sale_price_sqm', districts)).toBe(9000);
});

it('ignores missing values without treating them as zero', () => {
  expect(getBestValue(row('crime_level'), [district({ crime_level: null }), district({ crime_level: 4 })])).toBe(4);
  expect(getBestValue(row('crime_level'), [district({}), district({ crime_level: null })])).toBeNull();
});

it('does not pick a cheapest district across different currencies', () => {
  const districts = [district({ average_sale_price_sqm: 12000, crime_level: 3 }), district({ average_sale_price_sqm: 50000, crime_level: 5 }, 'Ukraine')];
  expect(getBestValue('average_sale_price_sqm', districts)).toBeNull();
  expect(getBestValue(row('crime_level'), districts)).toBe(3);
});
