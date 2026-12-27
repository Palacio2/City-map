import { useTranslation } from 'react-i18next';
import type { DistrictScore } from '@/shared/types/district.types';
import { CategoryIcon } from '@/shared/ui/CategoryIcon';
import { TransitCredit } from '@/shared/ui/TransitCredit';
import type { FieldFormatters } from '@/shared/utils/fieldFormatting';
import { getRatingColors } from '../utils/pdfReport';
import { explainScore } from '../utils/scoreText';

const FONT = '"Inter", system-ui, sans-serif';

interface PdfScoreCardProps {
  readonly item: DistrictScore;
  readonly formatters: FieldFormatters;
}

/** One score with its explanation, as in the view "Living here". */
export const PdfScoreCard = ({ item, formatters }: PdfScoreCardProps) => {
  const { t } = useTranslation('db');
  const { formatPrice, currency } = formatters;
  const colors = getRatingColors(item.score ?? 0);

  return (
    <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '12px 16px', fontFamily: FONT }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <span style={{ display: 'flex', fontSize: '16px', color: '#c5a47e' }}><CategoryIcon categoryKey={item.key} /></span>
        <h4 style={{ margin: 0, flex: 1, fontSize: '15px', fontWeight: 800, color: '#1a202c', fontFamily: FONT }}>{t(`district.scores.names.${item.key}`)}</h4>
        {item.score !== null && <span style={{ fontSize: '18px', fontWeight: 800, color: colors.color }}>{item.score.toFixed(1)}</span>}
      </div>
      {item.score === null ? (
        <p style={{ margin: '8px 0 0 0', fontSize: '12px', fontWeight: 700, color: '#475569' }}>{t('district.scores.not_enough_data')}</p>
      ) : (
        <div style={{ height: '6px', margin: '8px 0 0 0', borderRadius: '3px', backgroundColor: '#e2e8f0' }}>
          <div style={{ width: `${item.score * 10}%`, height: '6px', borderRadius: '3px', backgroundColor: colors.color }} />
        </div>
      )}
      <p style={{ margin: '6px 0 0 0', fontSize: '11.5px', lineHeight: 1.5, color: '#475569' }}>
        {explainScore(item, t, value => formatPrice(value, currency))}
      </p>
      <TransitCredit scores={[item]} className="mt-1 text-[#475569]" />
    </div>
  );
};
