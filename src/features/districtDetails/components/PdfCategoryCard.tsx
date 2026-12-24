import { useTranslation } from 'react-i18next';
import { HIDDEN_RATINGS } from '@shared/siteConfig';
import type { TransformedCategory } from '@/shared/types/district.types';
import { formatFieldValue } from '@/shared/utils/fieldFormatting';
import type { FieldFormatters } from '@/shared/utils/fieldFormatting';

const FONT = '"Inter", system-ui, sans-serif';

const getRatingColors = (rating: number) => {
  if (rating >= 8) return { color: '#15803d', backgroundColor: '#f0fdf4', borderColor: '#bbf7d0' };
  if (rating >= 5) return { color: '#b45309', backgroundColor: '#fffbeb', borderColor: '#fde68a' };
  return { color: '#b91c1c', backgroundColor: '#fef2f2', borderColor: '#fecaca' };
};

interface PdfCategoryCardProps {
  readonly category: TransformedCategory;
  readonly formatters: FieldFormatters;
}

export const PdfCategoryCard = ({ category, formatters }: PdfCategoryCardProps) => {
  const { t } = useTranslation('db');

  return (
    <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '16px 20px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', breakInside: 'avoid' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', paddingBottom: '10px', borderBottom: '1px solid #f1f5f9' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '36px', height: '36px', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px', color: '#c5a47e' }}>
            <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>{category.icon}</span>
          </div>
          <h4 style={{ margin: 0, fontSize: '15px', fontWeight: 800, color: '#1a202c', textTransform: 'uppercase', fontFamily: FONT }}>
            {t(`groups.${category.key}`, { defaultValue: category.key })}
          </h4>
        </div>
        {!HIDDEN_RATINGS.includes(category.key) && <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', fontWeight: 800, padding: '4px 10px', borderRadius: '8px', borderWidth: '1px', borderStyle: 'solid', ...getRatingColors(category.rating) }}>
          <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', lineHeight: 1 }}>{category.rating ? category.rating.toFixed(1) : '-'}</span>
        </div>}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {Object.values(category.fields).map((field) => {
          if (field.value === null || field.value === undefined) return null;
          return (
            <div key={field.key} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontFamily: FONT }}>
              <span style={{ color: '#64748b', fontWeight: 500 }}>{t(`common.fields.${field.key}`, { defaultValue: t(field.key) })}</span>
              <span style={{ fontWeight: 700, color: '#1e293b' }}>{formatFieldValue(field.value, field.type, field.key, formatters)}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
