import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { useFormat } from '@/shared/hooks/useFormat';
import type { CurrencyInfo } from '@/shared/hooks/useFormat';
import type { DistrictScore } from '@/shared/types/district.types';
import { CategoryIcon } from '@/shared/ui/CategoryIcon';
import { getRatingTextClass } from '@/shared/utils/districtRatings';

interface LivingScoresProps {
  readonly scores: DistrictScore[];
  readonly country?: string;
}

/** Every sentence appears only when its figure is known. */
function priceSentences(facts: DistrictScore['facts'], t: TFunction, price: (value: number) => string) {
  const { rent, rentTypical, sale, saleTypical, saleCount, house, houseTypical, houseCount } = facts;
  return [
    rent && t('district.scores.why.rent', { price: price(rent), typical: price(rentTypical) }),
    sale && t('district.scores.why.sale', { price: price(sale), typical: price(saleTypical) }),
    sale && saleCount && t('district.scores.why.few_sales', { count: saleCount }),
    house && t('district.scores.why.house', { price: price(house), typical: price(houseTypical) }),
    house && houseCount && t('district.scores.why.few_houses', { count: houseCount }),
  ].filter(Boolean).join(' ');
}

function explain({ key, facts }: DistrictScore, t: TFunction, price: (value: number) => string) {
  if (key === 'price') return priceSentences(facts, t, price);
  return t(`district.scores.why.${key}`, facts);
}

/** How people live in the district: a score, its place in the city and the figures it is made of. */
export const LivingScores = ({ scores, country }: LivingScoresProps) => {
  const { t } = useTranslation('db');
  const { formatPrice, getCurrencyInfo } = useFormat();
  const currency: CurrencyInfo = getCurrencyInfo(country);
  const price = (value: number) => formatPrice(value, currency);

  return (
    <section className="mb-6 md:mb-8" aria-labelledby="living-scores-title">
      <h3 id="living-scores-title" className="m-0 font-heading text-lg sm:text-xl font-semibold text-textMain">{t('district.scores.title')}</h3>
      <ul className="list-none m-0 mt-3 p-0 grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
        {scores.map(item => (
          <li key={item.key} className="bg-surface dark:bg-white/5 border border-borderClient dark:border-white/10 rounded-xl p-3 sm:p-4">
            <div className="flex items-center gap-2.5">
              <span className="text-accent shrink-0"><CategoryIcon categoryKey={item.key} /></span>
              <strong className="flex-1 min-w-0 font-semibold text-sm sm:text-base text-textMain">{t(`district.scores.names.${item.key}`)}</strong>
              {item.score !== null && <span className={`font-bold text-lg sm:text-xl ${getRatingTextClass(item.score)}`}>{item.score.toFixed(1)}</span>}
            </div>
            {item.score === null ? (
              <p className="m-0 mt-2 text-sm font-semibold text-textSecondary">{t('district.scores.not_enough_data')}</p>
            ) : (
              <div className="h-1.5 mt-2.5 rounded-full bg-hover dark:bg-white/10 overflow-hidden" aria-hidden="true">
                <div className="h-full rounded-full bg-accent" style={{ width: `${item.score * 10}%` }} />
              </div>
            )}
            <p className="m-0 mt-2 text-xs sm:text-[13px] leading-relaxed text-textSecondary">
              {explain(item, t, price)}
              {item.place !== null && item.of !== null && ` ${t('district.scores.place', { place: item.place, total: item.of })}`}
            </p>
          </li>
        ))}
      </ul>
      <p className="m-0 mt-3 text-xs text-textSecondary">{t('district.scores.sources')}</p>
    </section>
  );
};
