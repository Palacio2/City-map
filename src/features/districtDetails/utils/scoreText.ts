import type { TFunction } from 'i18next';
import type { DistrictScore } from '@/shared/types/district.types';

type FormatPrice = (value: number) => string;

/** Every sentence appears only when its figure is known. */
function priceSentences(facts: DistrictScore['facts'], t: TFunction, price: FormatPrice) {
  const { rent, rentTypical, sale, saleTypical, saleCount, house, houseTypical, houseCount } = facts;
  return [
    rent && t('district.scores.why.rent', { price: price(rent), typical: price(rentTypical) }),
    sale && t('district.scores.why.sale', { price: price(sale), typical: price(saleTypical) }),
    sale && saleCount && t('district.scores.why.few_sales', { count: saleCount }),
    house && t('district.scores.why.house', { price: price(house), typical: price(houseTypical) }),
    house && houseCount && t('district.scores.why.few_houses', { count: houseCount }),
  ].filter(Boolean).join(' ');
}

function reason({ key, facts }: DistrictScore, t: TFunction, price: FormatPrice) {
  if (Object.keys(facts).length === 0) return '';
  if (key === 'price') return priceSentences(facts, t, price);
  // Not every city publishes a timetable, and some leave out Saturday.
  if (key === 'transport' && facts.weekday === undefined) return t('district.scores.why.stops', facts);
  if (key === 'transport' && facts.saturday === undefined) return t('district.scores.why.transport_weekday', facts);
  const sentence = t(`district.scores.why.${key}`, facts);
  // Maps of the cities were drawn in different years.
  return key === 'quiet' && facts.year ? `${sentence} ${t('district.scores.why.quiet_year', facts)}` : sentence;
}

/** What the score is made of and its place in the city, the same on the page and in the PDF. */
export const explainScore = (item: DistrictScore, t: TFunction, price: FormatPrice): string => [
  reason(item, t, price),
  item.place !== null && item.of !== null && t('district.scores.place', { place: item.place, total: item.of }),
].filter(Boolean).join(' ');
