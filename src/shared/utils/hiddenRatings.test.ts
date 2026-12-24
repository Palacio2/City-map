import type { TFunction } from 'i18next';
import { expect, it, vi } from 'vitest';
import type { DistrictCategory } from '@/shared/config/districtFields';
import type { DistrictData } from '@/shared/types/district.types';
import { buildCategoryRows } from './comparisonHelpers';
import { transformDistrictsForDisplay } from './dataTransformers';
import { getAllCategoryStats, getAverageRating, getCardStats } from './districtRatings';

vi.mock('@shared/siteConfig', async original => ({ ...await original<object>(), HIDDEN_RATINGS: ['security'] }));

const category = (key: string, ratingDbKey: string, field: string): DistrictCategory => ({
  key, ratingDbKey, labelKey: key, icon: '', isPremium: false, fields: [{ key: field, dbKey: field, type: 'number' }],
});
const config = { security: category('security', 'safety_rating', 'cctv_count'), transport: category('transport', 'transport_rating', 'bus_stops_count') };

it('a hidden rating is left out of the card, its average and the comparison, while the counts stay', () => {
  const district = { id: 'd', name: 'D', filterData: { safety_rating: 2.7, transport_rating: 9, cctv_count: 30, bus_stops_count: 12 } } as unknown as DistrictData;
  const [shown] = transformDistrictsForDisplay([district], config, { isFree: false, isRealtor: true });
  const stats = getCardStats(shown.filterData);
  expect(stats.map(stat => stat.key)).toEqual(['transport']);
  expect(getAllCategoryStats(shown.filterData).map(stat => stat.key)).toEqual(['transport']);
  expect(getAverageRating(stats)).toBe('9.0');

  const t = ((key: string | string[]) => String(key)) as unknown as TFunction;
  const keys = (name: 'security' | 'transport') => buildCategoryRows(name, config[name], t).map(row => row.key);
  expect(keys('security')).toEqual(['header-security', 'filterData.security.fields.cctv_count.value']);
  expect(keys('transport')).toContain('rating_transport');
});
