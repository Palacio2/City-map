import type { ExportCustomData } from '@/features/reportBrand/types';
import { PdfSiteName } from '@/shared/ui/PdfSiteName';

const FONT = '"Inter", system-ui, sans-serif';

/** The corner of the report: the realtor's logo, else the agency name, else the name of the site. */
export const PdfBrand = ({ brand }: { readonly brand?: ExportCustomData | null }) => {
  if (brand?.logo) {
    return <img src={brand.logo} alt={brand.agencyName} style={{ maxWidth: '200px', maxHeight: '70px', flexShrink: 0 }} />;
  }
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', maxWidth: '320px', fontSize: brand?.agencyName ? '16px' : '20px', fontWeight: 800, padding: '10px 20px', border: '2px solid #1a202c', borderRadius: '8px', textTransform: 'uppercase', letterSpacing: brand?.agencyName ? '0.5px' : '2px', backgroundColor: '#f8fafc', fontFamily: FONT }}>
      <span style={{ lineHeight: 1.1, textAlign: 'center', overflowWrap: 'anywhere' }}>{brand?.agencyName || <PdfSiteName />}</span>
    </div>
  );
};
