import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { BooleanStatus } from '@/shared/ui/BooleanStatus';
import { useFormat } from '@/shared/hooks/useFormat';
import type { TransformedCategory, TransformedFieldData } from '@/shared/utils/dataTransformers';
import type { RatingVariant, StatsGridProps } from '../types';
import { formatFieldValue } from '../utils/fieldFormatting';
import { StatCard } from './StatCard';

const getRatingVariant = (rating: number): RatingVariant => {
  if (!rating) return 'default';
  if (rating >= 8) return 'high';
  if (rating >= 5) return 'medium';
  return 'low';
};

const getCrimeStyle = (value: number): string => {
  if (value <= 3) return 'text-success font-bold';
  if (value > 6) return 'text-danger font-bold';
  return 'text-warning font-bold';
};

export const StatsGrid = ({ filterData, selectedCategory, country }: StatsGridProps) => {
  const { t } = useTranslation('db');
  const { formatNumber, formatPrice, getCurrencyInfo } = useFormat();

  const renderValue = ({ value, type, key }: TransformedFieldData) => {
    const text = formatFieldValue(value, type, key, { t, formatNumber, formatPrice, currency: getCurrencyInfo(country) });
    if (type === 'crimeLevel') return <span className={getCrimeStyle(Number(value))}>{text}</span>;
    if (type === 'boolean' && typeof value !== 'number') return <BooleanStatus value={Boolean(value)} useIcons />;
    return text;
  };

  const categoriesToRender = useMemo(() => {
    const allCats = Object.values(filterData ?? {})
      .filter((cat): cat is TransformedCategory => Boolean(cat && typeof cat === 'object' && 'fields' in cat));

    return selectedCategory ? allCats.filter(c => c.key === selectedCategory) : allCats;
  }, [filterData, selectedCategory]);

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-4 md:gap-6 w-full box-border">
        {categoriesToRender.map((category, index) => (
          <div key={category.key} className="opacity-0 animate-fade-in-soft" style={{ animationDelay: `${index * 60}ms` }}>
            <StatCard
              title={t(`groups.${category.key}`, { defaultValue: category.key })}
              icon={category.icon}
              ratingValue={category.rating ? category.rating.toFixed(1) : t('district.status.na')}
              ratingVariant={getRatingVariant(category.rating)}
            >
              {Object.values(category.fields).map((fieldData) => {
                if (fieldData.value === null || fieldData.value === undefined) return null;
                return (
                  <div key={fieldData.key} className="flex justify-between py-1.5 sm:py-2.5 border-b border-dashed border-borderClient text-xs sm:text-[0.9rem] items-center last:border-b-0">
                    <span className="text-textSecondary">
                      {t(`common.fields.${fieldData.key}`, { defaultValue: t(fieldData.key) })}
                    </span>
                    <strong className="text-textMain font-semibold text-right">
                      {renderValue(fieldData)}
                    </strong>
                  </div>
                );
              })}
            </StatCard>
          </div>
        ))}
      </div>
      <style>{`
        @keyframes fadeInUpSoft { 0% { opacity: 0; transform: translateY(12px) scale(0.98); } 100% { opacity: 1; transform: translateY(0) scale(1); } }
        .animate-fade-in-soft { animation: fadeInUpSoft 0.6s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
      `}</style>
    </>
  );
};
