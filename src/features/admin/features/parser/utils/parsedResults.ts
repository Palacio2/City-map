import type { FormattedFieldItem } from '@/features/admin/core/types/ui.types';
import type { ParsedDistrictRowItem } from '../types';

const NUMERIC_TYPES = ['float', 'numeric', 'number', 'integer'];

/** The parser reports the GUS total under its own key, which is not a configured field. */
const CITY_POPULATION = { key: 'city_population', type: 'integer' };

/** Invalid input becomes null, which the server skips, rather than a made-up zero. */
export const parseMetricNumber = (value: unknown, type: string): number | null => {
    if (value === null || value === undefined || value === '') return null;
    const number = Number(String(value).replace(/\s/g, '').replace(',', '.'));
    if (!Number.isFinite(number)) return null;
    return type === 'integer' ? Math.round(number) : number;
};

export const toSavePayload = (row: ParsedDistrictRowItem, fields: Pick<FormattedFieldItem, 'key' | 'type'>[]): Record<string, unknown> => {
    const payload: Record<string, unknown> = { district_id: row.district_id };
    if (row.geojson !== undefined) payload.geojson = row.geojson;
    if (row.poi_data !== undefined || row.parsed_pois !== undefined) payload.poi_data = row.poi_data || row.parsed_pois;

    [...fields, CITY_POPULATION].forEach(({ key, type }) => {
        if (key in row) payload[key] = NUMERIC_TYPES.includes(type) ? parseMetricNumber(row[key], type) : row[key];
    });
    return payload;
};
