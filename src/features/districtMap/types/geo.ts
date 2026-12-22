import type { DynamicDistrictConfig } from '@/shared/config/districtFields';

export interface PoiData {
  type: string;
  /** Leaflet order: [latitude, longitude]. */
  coord: [number, number];
}

export interface ProcessedGeoData {
  geojson?: unknown;
  poi_data: PoiData[];
}

export interface GeoMapSidebarProps {
  readonly availableTypes: string[];
  readonly activeFilters: string[];
  readonly geoData: ProcessedGeoData | null;
  readonly isMobileFilterOpen: boolean;
  readonly setIsMobileFilterOpen: (open: boolean) => void;
  readonly toggleAll: () => void;
  readonly toggleFilter: (type: string) => void;
  readonly config: DynamicDistrictConfig | null;
}

export interface MapMarkersProps {
  readonly pois: PoiData[];
  readonly config: DynamicDistrictConfig | null;
}

export interface DistrictGeoMapModalProps {
  readonly isOpen: boolean;
  readonly onClose: () => void;
  readonly districtId?: string | number;
  readonly districtName?: string;
}
