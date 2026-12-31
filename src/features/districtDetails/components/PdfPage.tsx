import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import type { ExportCustomData } from '@/features/reportBrand/types';
import { PdfSiteName } from '@/shared/ui/PdfSiteName';

interface PdfPageProps {
  readonly pageNumber: number;
  readonly brand?: ExportCustomData | null;
  readonly children: ReactNode;
}

/** One A4 sheet: exportToPDF captures every .pdf-page element separately. */
export const PdfPage = ({ pageNumber, brand, children }: PdfPageProps) => {
  const { t } = useTranslation('db');

  const contacts = brand ? [brand.agencyName, brand.phone, brand.website].filter(Boolean).join(' · ') : '';

  return (
    <div className="pdf-page" style={{ width: '794px', height: '1123px', padding: '40px', boxSizing: 'border-box', position: 'relative', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      {children}
      <div data-pdf-footer style={{ position: 'absolute', bottom: '30px', left: '40px', right: '40px', paddingTop: '15px', borderTop: '1px solid #e2e8f0', textAlign: 'center', fontSize: '10px', color: '#94a3b8', display: 'flex', justifyContent: 'space-between', gap: '16px', fontFamily: '"Inter", system-ui, sans-serif' }}>
        <span style={{ textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 600 }}>
          {t('district.pdf.generated_auto', { defaultValue: 'WYGENEROWANO W' })} <strong style={{ color: '#1e293b' }}><PdfSiteName /></strong>
        </span>
        {contacts && <strong style={{ color: '#1e293b' }}>{contacts}</strong>}
        <span>{pageNumber}</span>
      </div>
    </div>
  );
};
