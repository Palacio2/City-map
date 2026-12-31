import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useFormat } from '@/shared/hooks/useFormat';
import type { DistrictScore, TransformedCategory } from '@/shared/types/district.types';
import type { DistrictPdfTemplateProps } from '../types';
import { usePdfPages } from '../hooks/usePdfPages';
import { findDistrictNumber, getReportCategories, PDF_COLUMNS, PDF_GAP_PX, PDF_SCORES_GAP_PX } from '../utils/pdfReport';
import { PdfBrand } from './PdfBrand';
import { PdfCategoryCard } from './PdfCategoryCard';
import { PdfPage } from './PdfPage';
import { PdfScoreCard } from './PdfScoreCard';

const FONT = '"Inter", system-ui, sans-serif';
const cardsStyle = (gap: number) => ({ display: 'grid', gridTemplateColumns: `repeat(${PDF_COLUMNS}, 1fr)`, gap: `${gap}px` });

type ReportCard = { key: string; score: DistrictScore } | { key: string; category: TransformedCategory };

export default function DistrictPdfTemplate({ district, photoOverride, brand, view = 'figures' }: DistrictPdfTemplateProps) {
  const { t } = useTranslation('db');
  const { formatNumber, formatPrice, formatDate, getCurrencyInfo } = useFormat();

  // A district without the new scores has only the figures.
  const isScores = view === 'scores' && Boolean(district?.scores?.length);
  const gap = isScores ? PDF_SCORES_GAP_PX : PDF_GAP_PX;
  const cards = useMemo((): ReportCard[] => {
    if (!district) return [];
    return isScores
      ? (district.scores ?? []).map(score => ({ key: score.key, score }))
      : getReportCategories(district).map(category => ({ key: category.key, category }));
  }, [district, isScores]);
  const { reportRef, pages: [firstPage, ...extraPages] } = usePdfPages(cards, gap);

  if (!district) return null;

  const { name, photo_url } = district;
  const currency = getCurrencyInfo(district.country);
  const formatters = { t, formatNumber, formatPrice, currency };
  const photo = photoOverride ?? photo_url;
  const drawCard = (card: ReportCard) => 'score' in card
    ? <PdfScoreCard key={card.key} item={card.score} formatters={formatters} />
    : <PdfCategoryCard key={card.key} category={card.category} formatters={formatters} />;

  const population = findDistrictNumber(district, 'population');
  const salary = findDistrictNumber(district, 'averageSalary', 'average_salary');
  const unemployment = findDistrictNumber(district, 'unemploymentRate', 'unemployment_rate');
  const propertyPrice = findDistrictNumber(district, 'propertyPrice', 'average_sale_price_sqm');

  const summary = [
    { label: t('common.fields.population', { defaultValue: t('population') }), value: population !== null ? `${district.populationEstimated ? '≈ ' : ''}${formatNumber(population)}` : '-' },
    { label: t('average_salary'), value: salary !== null ? formatPrice(salary, currency) : '-', color: '#c5a47e' },
    { label: t('unemployment_rate'), value: unemployment !== null ? `${unemployment}%` : '-' },
    { label: t('common.fields.propertyPricePerSqm', { defaultValue: t('propertyPricePerSqm') }), value: propertyPrice !== null ? formatPrice(propertyPrice, currency) : '-' },
  ];

  return (
    <div ref={reportRef} style={{ backgroundColor: '#ffffff', color: '#1a202c', fontFamily: FONT, width: '794px' }}>
      <PdfPage pageNumber={1} brand={brand}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '3px solid #c5a47e', paddingBottom: '16px', marginBottom: '24px' }}>
          <div>
            <h1 style={{ fontSize: '32px', fontWeight: 800, margin: 0, textTransform: 'uppercase', letterSpacing: '-0.5px', fontFamily: FONT }}>{name}</h1>
            <p style={{ fontSize: '13px', color: '#718096', margin: '8px 0 0 0', fontWeight: 500, fontFamily: FONT }}>
              {t('district.pdf.report_date')}: {formatDate(new Date())}
            </p>
            {photo && district.photo_credit && (
              <p style={{ fontSize: '10px', color: '#718096', margin: '4px 0 0 0', fontFamily: FONT }}>
                {t('district.photo.author')}: {[district.photo_credit.author, district.photo_credit.license].filter(Boolean).join(', ')}
              </p>
            )}
          </div>
          <PdfBrand brand={brand} />
        </div>

        <div style={{ display: 'flex', gap: '24px', height: '210px', marginBottom: '24px', flexShrink: 0 }}>
          <div style={{ flex: 1.5, borderRadius: '16px', overflow: 'hidden', backgroundColor: '#f1f5f9', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}>
            {photo ? (
              <div
                style={{
                  width: '100%',
                  height: '100%',
                  backgroundImage: `url(${photo})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  backgroundRepeat: 'no-repeat'
                }}
              />
            ) : (
              <div style={{ width: '100%', height: '100%', backgroundColor: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '48px', color: '#cbd5e1' }}>🏙️</div>
            )}
          </div>

          <div style={{ flex: 1, backgroundColor: '#ffffff', padding: '20px 24px', borderRadius: '16px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)' }}>
            <h3 style={{ fontSize: '14px', textTransform: 'uppercase', color: '#c5a47e', fontWeight: 800, margin: '0 0 10px 0', paddingBottom: '10px', borderBottom: '1px solid #f1f5f9', fontFamily: FONT }}>
              {t('district.pdf.general_info', { defaultValue: 'INFORMACJE OGÓLNE' })}
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', flexGrow: 1, justifyContent: 'space-around' }}>
              {summary.map(({ label, value, color }, index) => (
                <div key={index} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                  <span style={{ color: '#718096', fontWeight: 600 }}>{label}</span>
                  <span style={{ fontWeight: 800, color }}>{value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {brand?.comments && (
          <div style={{ marginBottom: '16px', padding: '12px 16px', borderRadius: '8px', border: '1px solid #e2e8f0', backgroundColor: '#f8fafc', fontSize: '11px', lineHeight: 1.5, color: '#4a5568', whiteSpace: 'pre-line', overflowWrap: 'anywhere', flexShrink: 0, fontFamily: FONT }}>
            <strong style={{ display: 'block', marginBottom: '4px', color: '#1a202c' }}>{t('stats.export.agent_comments')}:</strong>
            {brand.comments}
          </div>
        )}

        {isScores && (
          <div style={{ marginBottom: '14px', flexShrink: 0 }}>
            <h2 style={{ fontSize: '18px', fontWeight: 800, margin: 0, color: '#1a202c', fontFamily: FONT }}>{t('district.views.scores')}</h2>
            <p style={{ margin: '4px 0 0 0', fontSize: '10px', lineHeight: 1.4, color: '#718096', fontFamily: FONT }}>{t('district.scores.sources')}</p>
          </div>
        )}
        <div data-pdf-cards style={cardsStyle(gap)}>
          {firstPage.map(drawCard)}
        </div>
      </PdfPage>

      {extraPages.map((pageCards, index) => (
        <PdfPage key={index} pageNumber={index + 2} brand={brand}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '3px solid #c5a47e', paddingBottom: '16px', marginBottom: '24px' }}>
             <h2 style={{ fontSize: '24px', fontWeight: 800, margin: 0, textTransform: 'uppercase', color: '#1a202c', fontFamily: FONT }}>
               {name} - {t('district.pdf.details_continued', { defaultValue: 'SZCZEGÓŁY (Ciąg dalszy)' })}
             </h2>
          </div>

          <div data-pdf-cards style={cardsStyle(gap)}>
            {pageCards.map(drawCard)}
          </div>
        </PdfPage>
      ))}
    </div>
  );
}
