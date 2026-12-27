import { useTranslation } from 'react-i18next';
import type { DistrictScore } from '@/shared/types/district.types';

interface TransitCreditProps {
  readonly scores?: readonly DistrictScore[];
  readonly className?: string;
}

/** The licence of zbiorkom.live asks for this link wherever its timetables are used, next to the data itself. */
export const TransitCredit = ({ scores = [], className = '' }: TransitCreditProps) => {
  const { t } = useTranslation('db');
  const source = scores.find(({ source: name }) => name)?.source;
  if (!source) return null;
  return (
    <p className={`m-0 text-[11px] sm:text-xs ${className}`}>
      {t('district.scores.data')}: <a href={`https://${source}`} target="_blank" rel="noopener noreferrer" onClick={event => event.stopPropagation()} className="text-inherit underline underline-offset-2">{source}</a>
    </p>
  );
};
