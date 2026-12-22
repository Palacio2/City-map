import { useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { exportToPDF } from '@/shared/utils/pdfExport';

export const usePdfExport = (fileNamePrefix?: string) => {
  const { t } = useTranslation('db');
  const [isDownloading, setIsDownloading] = useState<boolean>(false);

  const downloadPdf = useCallback(async (elementId: string) => {
    setIsDownloading(true);
    const prefix = fileNamePrefix || t('district.pdf.default_filename');
    const saved = await exportToPDF(elementId, `${prefix}_${new Date().toISOString().slice(0, 10)}.pdf`);
    setIsDownloading(false);
    if (!saved) alert(t('district.errors.pdf_failed'));
  }, [fileNamePrefix, t]);

  return { isDownloading, downloadPdf };
};
