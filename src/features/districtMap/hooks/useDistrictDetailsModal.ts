import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useSubscription } from '@/features/subscription/context/SubscriptionContext';
import { trackDistrictVisit } from '@/features/stats/api/statsApi';
import { useBodyScrollLock } from '@/shared/hooks/useBodyScrollLock';
import { useImageToBase64 } from '@/shared/hooks/useImageToBase64';
import { usePdfExport } from '@/shared/hooks/usePdfExport';
import type { TransformedDistrict } from '@/shared/utils/dataTransformers';
import { MODAL_ANIMATION_MS } from '../config/modalStyles';
import type { DistrictDetailsModalProps } from '../types';

export const PDF_CONTAINER_ID = 'district-pdf-container';

export const useDistrictDetailsModal = ({
  district,
  isOpen,
  onClose
}: Pick<DistrictDetailsModalProps, 'district' | 'isOpen' | 'onClose'>) => {
  const { city: paramCity } = useParams<{ city: string }>();
  const { isRealtor, isFree } = useSubscription();
  const [shouldRender, setShouldRender] = useState(isOpen);
  const [isAnimatingOut, setIsAnimatingOut] = useState(false);
  const [cachedDistrict, setCachedDistrict] = useState(district);
  const [isMapOpen, setIsMapOpen] = useState(false);
  const [isCommentsOpen, setIsCommentsOpen] = useState(false);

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
    if (isOpen) setIsCommentsOpen(false);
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
  const pdfPhoto = useImageToBase64(currentDistrict?.photo_url || null);

  useBodyScrollLock(shouldRender);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      // Close only the topmost layer.
      if (isMapOpen) setIsMapOpen(false);
      else onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, isMapOpen, onClose]);

  return {
    currentDistrict,
    cityName,
    isFree,
    isRealtor,
    shouldRender,
    isAnimatingOut,
    isMapOpen,
    setIsMapOpen,
    isCommentsOpen,
    setIsCommentsOpen,
    isDownloading,
    downloadPdf: () => downloadPdf(PDF_CONTAINER_ID),
    pdfPhoto,
  };
};
