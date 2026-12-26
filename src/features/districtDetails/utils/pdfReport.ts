import type { TransformedCategory, TransformedDistrict } from '@/shared/types/district.types';

export const PDF_COLUMNS = 2;
export const PDF_GAP_PX = 24;
/** The eight scores fit on the first page with a smaller gap. */
export const PDF_SCORES_GAP_PX = 12;

const isCategory = (value: unknown): value is TransformedCategory =>
  typeof value === 'object' && value !== null && 'fields' in value && Boolean(value.fields);

const getCategories = (district: TransformedDistrict): TransformedCategory[] =>
  Object.values(district.filterData ?? {}).filter(isCategory);

export const getReportCategories = (district: TransformedDistrict) => getCategories(district).filter(category => category.key !== 'general');

export const getRatingColors = (rating: number) => {
  if (rating >= 8) return { color: '#15803d', backgroundColor: '#f0fdf4', borderColor: '#bbf7d0' };
  if (rating >= 5) return { color: '#b45309', backgroundColor: '#fffbeb', borderColor: '#fde68a' };
  return { color: '#b91c1c', backgroundColor: '#fef2f2', borderColor: '#fecaca' };
};

/** Free height for the cards: the first page also holds the photo and the summary. */
export interface PdfSpace { readonly first: number; readonly next: number }

/** Moves whole rows of cards to the next page when they do not fit. The first page may stay without cards, the others may not. */
export const paginateCategories = <T>(cards: T[], rowHeights: number[], space: PdfSpace, gap = PDF_GAP_PX): T[][] => {
  const pages: T[][] = [[]];
  let used = 0;
  rowHeights.forEach((height, row) => {
    const isFirst = pages.length === 1;
    const isEmpty = pages[pages.length - 1].length === 0;
    const needed = height + (isEmpty ? 0 : gap);
    if (used + needed > (isFirst ? space.first : space.next) && (isFirst || !isEmpty)) {
      pages.push([]);
      used = height;
    } else used += needed;
    pages[pages.length - 1].push(...cards.slice(row * PDF_COLUMNS, (row + 1) * PDF_COLUMNS));
  });
  return pages;
};

const firstNumber = (values: unknown[]): number | null => {
  const value = values.find(item => item !== null && item !== undefined);
  const number = Number(value);
  return value === undefined || Number.isNaN(number) ? null : number;
};

/** Looks a metric up on the district itself, in its raw data, then in the visible categories. */
export const findDistrictNumber = (district: TransformedDistrict, ...keys: string[]): number | null => {
  const raw = Array.isArray(district.district_data) ? district.district_data[0] : district.district_data;
  return firstNumber([
    ...keys.map(key => district[key]),
    ...keys.map(key => raw?.[key]),
    ...getCategories(district).flatMap(({ fields }) => keys.map(key => fields[key]?.value)),
  ]);
};
