import type { ReactNode } from 'react';
import type { TFunction } from 'i18next';
import { HIDDEN_RATINGS } from '@shared/siteConfig';
import type { DistrictCategory } from '@/shared/config/districtFields';
import { extractRating } from './districtExtractors';
import { formatFieldValue } from './fieldFormatting';
import { formatPrice, formatNumber, getCurrencyInfo } from './formatters';
import type { RowDef } from '@/shared/types/comparison.types';

export type { RowDef };

export const safeStringify = (val: unknown): string => {
  if (val === null || val === undefined) return '-';
  if (typeof val === 'string' || typeof val === 'number' || typeof val === 'boolean') return val.toString();
  return '-';
};

export const buildCategoryRows = (
  catKey: string,
  categoryConfig: DistrictCategory,
  t: TFunction,
  ratingRenderer?: (val: number | null) => ReactNode,
  hasRating = true
): RowDef[] => {
  const catName = t(`groups.${catKey}`, { defaultValue: catKey });
  const catHeader: RowDef = {
    type: 'header',
    title: catName,
    key: `header-${catKey}`
  };

  const ratingRow: RowDef = {
    label: t(['stats.comparison.rating', 'rating'], { defaultValue: 'Rating' }),
    key: `rating_${catKey}`,
    format: (_, d) => {
      const val = extractRating(d, catKey);
      if (ratingRenderer) {
        return ratingRenderer(val);
      }
      return (val !== null && val !== undefined) ? Number(val).toFixed(1) : '-';
    }
  };

  const fieldRows: RowDef[] = (categoryConfig.fields || []).map((f) => {
    const baseKey = (f.key as string) || '';
    const withCount = baseKey.endsWith('_count') ? baseKey : `${baseKey}_count`;
    const withoutCount = baseKey.replace('_count', '');

    return {
      label: t([
        `common.fields.${baseKey}`,
        baseKey,
        `common.fields.${withCount}`,
        withCount,
        `common.fields.${withoutCount}`,
        withoutCount
      ], { defaultValue: withoutCount }),
      key: `filterData.${catKey}.fields.${f.key}.value`,
      format: (val: unknown, district) => {
        if (val === null || val === undefined) return '-';
        return formatFieldValue(val, f.type, f.key, { t, formatNumber, formatPrice, currency: getCurrencyInfo(district.country) });
      }
    };
  });

  return [catHeader, ...(hasRating && !HIDDEN_RATINGS.includes(catKey) ? [ratingRow] : []), ...fieldRows];
};
