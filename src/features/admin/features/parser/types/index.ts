import type { GeoEntity } from '@/features/admin/core/types/geo.types';

export type EntityItem = GeoEntity;
export type ParserConfig = Record<string, unknown>;

export interface FoundDistrict {
    name: string;
}

export interface LogEntry {
    id: string | number;
    msg: string;
    time?: string;
    type: 'info' | 'warning' | 'error';
}

export interface ParsedDistrictRowItem {
    district_id: string;
    district_name: string;
    [key: string]: unknown;
}
