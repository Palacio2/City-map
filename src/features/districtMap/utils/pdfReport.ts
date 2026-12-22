import type { TransformedCategory, TransformedDistrict } from '@/shared/utils/dataTransformers';

const FIRST_PAGE_CATEGORIES = 4;
const NEXT_PAGE_CATEGORIES = 8;

const isCategory = (value: unknown): value is TransformedCategory =>
  typeof value === 'object' && value !== null && 'fields' in value && Boolean(value.fields);

const getCategories = (district: TransformedDistrict): TransformedCategory[] =>
  Object.values(district.filterData ?? {}).filter(isCategory);

/** The first page also holds the photo and the summary, so it fits fewer categories. */
export const paginateCategories = (district: TransformedDistrict) => {
  const categories = getCategories(district).filter(category => category.key !== 'general');
  const extraPages: TransformedCategory[][] = [];
  for (let i = FIRST_PAGE_CATEGORIES; i < categories.length; i += NEXT_PAGE_CATEGORIES) {
    extraPages.push(categories.slice(i, i + NEXT_PAGE_CATEGORIES));
  }
  return { firstPage: categories.slice(0, FIRST_PAGE_CATEGORIES), extraPages };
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
