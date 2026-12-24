import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

interface PdfPageProps {
  readonly pageNumber: number;
  readonly children: ReactNode;
}

/** One A4 sheet: exportToPDF captures every .pdf-page element separately. */
export const PdfPage = ({ pageNumber, children }: PdfPageProps) => {
  const { t } = useTranslation('db');

  return (
    <div className="pdf-page" style={{ width: '794px', height: '1123px', padding: '40px', boxSizing: 'border-box', position: 'relative', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      {children}
      <div data-pdf-footer style={{ position: 'absolute', bottom: '30px', left: '40px', right: '40px', paddingTop: '15px', borderTop: '1px solid #e2e8f0', textAlign: 'center', fontSize: '10px', color: '#94a3b8', display: 'flex', justifyContent: 'space-between', fontFamily: '"Inter", system-ui, sans-serif' }}>
        <span style={{ textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 600 }}>
          {t('district.pdf.generated_auto', { defaultValue: 'WYGENEROWANO W' })} <strong style={{ color: '#1e293b' }}>Kvartal</strong>
        </span>
        <span>Page {pageNumber}</span>
      </div>
    </div>
  );
};
