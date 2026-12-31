import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import type { ExportCustomData } from '@/features/reportBrand/types';
import { useSubscription } from '@/features/subscription/context/useSubscription';
import { trackDistrictVisit } from '@/shared/api/activityApi';
import { useBodyScrollLock } from '@/shared/hooks/useBodyScrollLock';
import { useDialog } from '@/shared/hooks/useDialog';
import { usePdfExport } from '@/shared/hooks/usePdfExport';
import type { TransformedDistrict } from '@/shared/types/district.types';
import { readAsDataUrl } from '@/shared/utils/readAsDataUrl';
import { MODAL_ANIMATION_MS } from '../config/modalStyles';
import type { DistrictDetailsModalProps, DistrictView } from '../types';

interface PdfRequest {
  photo?: string | null;
  brand?: ExportCustomData | null;
}

export const PDF_CONTAINER_ID = 'district-pdf-container';

export const useDistrictDetailsModal = ({
  district,
  isOpen,
  onClose
}: Pick<DistrictDetailsModalProps, 'district' | 'isOpen' | 'onClose'>) => {
  const { city: paramCity } = useParams<{ city: string }>();
  const { isRealtor, isGuest } = useSubscription();
  const [shouldRender, setShouldRender] = useState(isOpen);
  const [isAnimatingOut, setIsAnimatingOut] = useState(false);
  const [cachedDistrict, setCachedDistrict] = useState(district);
  const [isMapOpen, setIsMapOpen] = useState(false);
  const [isCommentsOpen, setIsCommentsOpen] = useState(false);
  const [view, setView] = useState<DistrictView>('scores');

  useEffect(() => {
    if (isOpen) {
      setShouldRender(true);
      setIsAnimatingOut(false);
      setCachedDistrict(district);
    } else if (shouldRender) {
      setIsAnimatingOut(true);
      const timer = setTimeout(() => {
        setShouldRender(false);
        setIsAnimatingOut(false);
      }, MODAL_ANIMATION_MS);
      return () => clearTimeout(timer);
    }
  }, [isOpen, district, shouldRender]);

  const districtId = district?.id;

  // The component outlives a single district, so each opening starts from the stats view.
  useEffect(() => {
    setIsMapOpen(false);
    if (!isOpen) return;
    setIsCommentsOpen(false);
    setView('scores');
  }, [isOpen, districtId]);

  useEffect(() => {
    if (isOpen && districtId != null) {
      trackDistrictVisit({ id: districtId, city: district?.city, country: district?.country } as TransformedDistrict).catch(console.error);
    }
  }, [isOpen, districtId, district?.city, district?.country]);

  // The closing animation still shows the district after the parent has dropped it.
  const currentDistrict = district || cachedDistrict;
  const cityName = paramCity || currentDistrict?.city;
  const { isDownloading, downloadPdf } = usePdfExport(currentDistrict ? `${currentDistrict.name || 'report'}_report` : 'district_report');
  // The report is large and needs the photo itself, so it exists only while a PDF is being made.
  const [pdf, setPdf] = useState<PdfRequest | null>(null);
  const [isBrandOpen, setIsBrandOpen] = useState(false);
  useEffect(() => { setPdf(null); setIsBrandOpen(false); }, [isOpen, districtId]);
  const startPdf = async (settings: ExportCustomData | null = null) => {
    setIsBrandOpen(false);
    const request: PdfRequest = {};
    setPdf(request);
    const [photo, logo] = await Promise.all([readAsDataUrl(currentDistrict?.photo_url), readAsDataUrl(settings?.logo)]);
    const brand = settings && { ...settings, logo };
    // Another district may have been opened meanwhile.
    setPdf(current => current === request ? { photo, brand } : current);
  };
  const handlePdfReady = useCallback(() => {
    void downloadPdf(PDF_CONTAINER_ID).finally(() => setPdf(null));
  }, [downloadPdf]);

  useBodyScrollLock(shouldRender);

  const dialogRef = useDialog<HTMLDialogElement>(isOpen && shouldRender, onClose);

  return {
    dialogRef,
    currentDistrict,
    cityName,
    isGuest,
    isRealtor,
    shouldRender,
    isAnimatingOut,
    isMapOpen,
    setIsMapOpen,
    isCommentsOpen,
    setIsCommentsOpen,
    view,
    setView,
    isDownloading: isDownloading || pdf !== null,
    startPdf,
    isBrandOpen,
    setIsBrandOpen,
    isPdfMounted: pdf?.photo !== undefined,
    pdfPhoto: pdf?.photo,
    pdfBrand: pdf?.brand,
    handlePdfReady,
  };
};
