import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { MapContainer, GeoJSON } from 'react-leaflet';
import { BaseTileLayer } from '@/shared/ui/BaseTileLayer';
import type { GeoJsonObject } from 'geojson';
import 'leaflet/dist/leaflet.css';
import 'leaflet.markercluster/dist/MarkerCluster.css';
import 'leaflet.markercluster/dist/MarkerCluster.Default.css';
import { FiX, FiFilter } from 'react-icons/fi';
import { useTheme } from '@/shared/theme/useTheme';
import { useDialog } from '@/shared/hooks/useDialog';
import Loader from '@/shared/ui/Loader';
import { useGeoMapData } from '../hooks/useGeoMapData';
import type { DistrictGeoMapModalProps } from '../types/geo';
import { getOutside } from '../utils/outsideArea';
import { GeoMapSidebar } from './GeoMapSidebar';
import { LoadError } from '@/shared/ui/LoadError';
import { MapMarkers } from './MapMarkers';
import { MapUpdater } from './MapUpdater';

// The colours are in index.css, so that they follow the theme.
const BORDER_STYLE = { className: 'district-border' };
const OUTSIDE_STYLE = { className: 'district-outside' };

export default function DistrictGeoMapModal({ isOpen, onClose, districtId, districtName }: DistrictGeoMapModalProps) {
  const { t } = useTranslation('db');
  const {
    geoData,
    isLoading,
    error,
    refetch,
    availableTypes,
    filteredPois,
    activeFilters,
    isMobileFilterOpen,
    setIsMobileFilterOpen,
    toggleFilter,
    toggleAll,
    config
  } = useGeoMapData(districtId, isOpen);

  const { theme } = useTheme();
  const outside = useMemo(() => getOutside(geoData?.geojson), [geoData?.geojson]);

  const dialogRef = useDialog<HTMLDialogElement>(isOpen, onClose);

  if (!isOpen) return null;

  let mapContent;
  if (isLoading) {
    mapContent = (
      <div className="w-full h-full flex items-center justify-center bg-surface">
        <Loader />
      </div>
    );
  } else if (error) {
    mapContent = <LoadError onRetry={refetch} />;
  } else if (availableTypes.length === 0 && !geoData?.geojson) {
    mapContent = (
      <div className="w-full h-full flex items-center justify-center bg-surface font-heading text-textSecondary text-xl">
        {t('district.status.no_data')}
      </div>
    );
  } else {
    mapContent = (
      <>
        <GeoMapSidebar
          availableTypes={availableTypes}
          activeFilters={activeFilters}
          geoData={geoData}
          isMobileFilterOpen={isMobileFilterOpen}
          setIsMobileFilterOpen={setIsMobileFilterOpen}
          toggleAll={toggleAll}
          toggleFilter={toggleFilter}
          config={config}
        />
        <div className="district-map flex-1 relative h-full">
          {availableTypes.length > 0 && (
            <button
              type="button"
              className="md:hidden absolute bottom-6 left-1/2 -translate-x-1/2 z-[1000] bg-surface text-textMain border border-borderClient py-3 px-6 rounded-full font-heading font-bold text-[0.95rem] flex items-center justify-center gap-2.5 shadow-hover cursor-pointer"
              onClick={() => setIsMobileFilterOpen(true)}
            >
              <FiFilter size={20} /><span>{t('district.map.filters')}</span>
            </button>
          )}
          <MapContainer center={[52, 19]} zoom={6} className="w-full h-full z-0" zoomControl={true} maxZoom={18}>
            <BaseTileLayer variant={theme === 'dark' ? 'dark_all' : 'light_all'} />
            <MapUpdater geoData={geoData} />
            {outside && <GeoJSON data={outside} style={OUTSIDE_STYLE} interactive={false} />}
            {Boolean(geoData?.geojson) && <GeoJSON data={geoData!.geojson as GeoJsonObject} style={BORDER_STYLE} interactive={false} />}
            <MapMarkers pois={filteredPois} config={config} />
          </MapContainer>
        </div>
      </>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-[8px] z-[3000] flex items-center justify-center md:p-6 animate-fadeIn">
      <button
        type="button"
        className="absolute inset-0 w-full h-full bg-transparent border-none appearance-none cursor-default z-0"
        onClick={onClose}
        aria-label={t('district.actions.close')}
        tabIndex={-1}
      />
      <dialog
        ref={dialogRef}
        open
        aria-modal="true"
        className="relative z-10 bg-surface w-full max-w-[1400px] h-[100dvh] md:h-[90vh] md:rounded-xl flex flex-col overflow-hidden shadow-modal animate-slideUp border-none p-0 m-0"
        onClick={e => e.stopPropagation()}
        aria-labelledby="geo-modal-title"
      >
        <div className="flex justify-between items-center py-5 px-6 bg-body border-b border-borderClient shrink-0">
          <h3 id="geo-modal-title" className="m-0 font-heading text-xl md:text-2xl text-textMain font-bold tracking-wide">
            {districtName}
          </h3>
          <button
            type="button"
            className="bg-black/5 hover:bg-danger/10 border-none text-textSecondary hover:text-danger w-10 h-10 rounded-full flex items-center justify-center cursor-pointer transition-all hover:scale-105"
            onClick={onClose}
            aria-label={t('district.actions.close')}
          >
            <FiX size={24} />
          </button>
        </div>
        <div className="flex-1 flex flex-row relative overflow-hidden bg-body">
          {mapContent}
        </div>
      </dialog>
    </div>
  );
}
