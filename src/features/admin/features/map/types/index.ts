import type { NormalizedPoiPoint } from '@/features/admin/core/types/geo.types';

export interface MapCity {
    name: string;
    coords: [number, number];
    zoom?: number;
}

export type MapLayer = 'polygons' | 'markers' | 'all';

export interface MapCityOption {
    id: string;
    name: string;
    countryName?: string;
}

export interface MapEditorRow {
    id: string;
    name: string;
    geojson?: unknown;
    [key: string]: unknown;
}

export interface MapEditorModalProps {
    isOpen: boolean;
    onClose: () => void;
    rowData: MapEditorRow | null;
    onSaveMapData: (pois: NormalizedPoiPoint[], counts: Record<string, number>) => void;
    readOnly?: boolean;
}

export type IndexedPoiPoint = NormalizedPoiPoint & { originalIndex: number };
