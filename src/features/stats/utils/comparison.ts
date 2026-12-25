import type { TFunction } from 'i18next';
import { HIDDEN_FIELDS } from '@shared/siteConfig';
import type { DynamicDistrictConfig } from '@/shared/config/districtFields';
import type { RowDef } from '@/shared/types/comparison.types';
import type { TransformedDistrict } from '@/shared/types/district.types';
import { buildCategoryRows } from '@/shared/utils/comparisonHelpers';
import { extractBaseVal, extractRating } from '@/shared/utils/districtExtractors';
import { formatNumber, formatPrice, getCurrencyInfo, getValue } from '@/shared/utils/formatters';

const BASE_KEYS = new Set(['average_sale_price_sqm', 'average_rent_price', 'population']);

// Database field codes, as delivered by get-filters-config.
const LOW_IS_BETTER = new Set([
  'average_sale_price_sqm',
  'average_property_price',
  'average_rent_price',
  'unemployment_rate',
  'crime_level',
  'utilities_cost_per_sqm',
]);

// Category rows are keyed as filterData.<category>.fields.<field code>.value.
const getFieldCode = (rowKey: string) => /\.fields\.(.+)\.value$/.exec(rowKey)?.[1] ?? rowKey;

export function getRowValue(district: TransformedDistrict, rowKey?: string): unknown {
  if (!rowKey) return null;
  if (BASE_KEYS.has(rowKey)) return extractBaseVal(district, rowKey);
  if (rowKey.startsWith('rating_')) return extractRating(district, rowKey.replace('rating_', ''));
  return getValue(district, rowKey);
}

export function getBestValue(rowKey: string, districts: TransformedDistrict[]): number | null {
  const fieldCode = getFieldCode(rowKey);
  // Amounts in different currencies are not comparable as plain numbers.
  if (/price|cost|salary/.test(fieldCode) && new Set(districts.map(d => getCurrencyInfo(d.country).code)).size > 1) return null;

  const values = districts.map(d => getRowValue(d, rowKey))
    .filter((v): v is number => typeof v === 'number' && !Number.isNaN(v));
  if (values.length === 0) return null;
  return LOW_IS_BETTER.has(fieldCode) ? Math.min(...values) : Math.max(...values);
}

export function buildComparisonRows(
  config: DynamicDistrictConfig | null,
  t: TFunction,
  ratingRenderer?: Parameters<typeof buildCategoryRows>[3],
): RowDef[] {
  const baseRows: RowDef[] = [
    {
      label: t(['common.fields.propertyPricePerSqm', 'propertyPricePerSqm'], { defaultValue: 'propertyPricePerSqm' }),
      key: 'average_sale_price_sqm',
      format: (_, d) => formatPrice(extractBaseVal(d, 'average_sale_price_sqm'), getCurrencyInfo(d.country)),
    },
    {
      label: t(['common.fields.average_rent_price', 'average_rent_price'], { defaultValue: 'average_rent_price' }),
      key: 'average_rent_price',
      format: (_, d) => formatPrice(extractBaseVal(d, 'average_rent_price'), getCurrencyInfo(d.country)),
    },
    {
      label: t(['common.fields.population', 'population'], { defaultValue: 'population' }),
      key: 'population',
      format: (_, d) => {
        const population = formatNumber(extractBaseVal(d, 'population'));
        return d.populationEstimated ? `≈ ${population}` : population;
      },
    },
  ];
  const visibleRows = baseRows.filter(row => !HIDDEN_FIELDS.includes(row.key ?? ''));
  if (!config) return visibleRows;
  return [...visibleRows, ...Object.values(config).flatMap(cat => buildCategoryRows(cat.key, cat, t, ratingRenderer))];
}
