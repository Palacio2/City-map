import { byLanguage } from '@shared/languages';
import type { FieldFormData, FieldRow } from '../types';

export const initialFieldForm: FieldFormData = {
    field_code: '',
    admin_label: '',
    labels: byLanguage(() => ''),
    icon: '📍',
    data_type: 'integer',
    ui_group: '',
    source_type: 'osm',
    parser_config: '{\n  "osm": {\n    "operator": "OR",\n    "filters": []\n  }\n}',
    ui_component: 'input_number',
    is_visible_table: true,
    is_visible_form: true,
    sort_order: 0,
    is_active: true,
    is_premium: false,
    is_realtor_only: false
};

// Older rows use names that the form does not offer, which would leave its lists empty.
const SOURCE_NAMES: Record<string, string> = { osm_pbf: 'osm', otodom: 'scraper' };
const DATA_TYPE_NAMES: Record<string, string> = { number: 'numeric', float: 'numeric' };

export function toFieldForm(row: FieldRow): FieldFormData {
    const config: unknown = row.parser_config;
    return {
        id: row.id,
        field_code: row.field_code,
        admin_label: row.admin_label,
        labels: byLanguage(language => row.labels?.[language] ?? ''),
        icon: row.icon,
        data_type: DATA_TYPE_NAMES[row.data_type] ?? row.data_type,
        ui_group: row.ui_group,
        source_type: SOURCE_NAMES[row.source_type] ?? row.source_type,
        ui_component: row.ui_component || 'input_number',
        sort_order: row.sort_order,
        // Nullable in the database, while the server accepts only booleans.
        is_visible_table: Boolean(row.is_visible_table),
        is_visible_form: Boolean(row.is_visible_form),
        is_active: Boolean(row.is_active),
        is_premium: Boolean(row.is_premium),
        is_realtor_only: Boolean(row.is_realtor_only),
        parser_config: typeof config === 'string' ? config : config ? JSON.stringify(config, null, 2) : ''
    };
}

export function isValidJson(text: string): boolean {
    if (!text.trim()) return true;
    try {
        JSON.parse(text);
        return true;
    } catch {
        return false;
    }
}

const INPUTS: Record<string, string> = { boolean: 'checkbox', text: 'input_text' };

/** An empty parser config means that the field has none. */
export function toFieldPayload(form: FieldFormData): Record<string, unknown> {
    return { ...form, ui_component: INPUTS[form.data_type] ?? form.ui_component, sort_order: Number(form.sort_order) || 0, parser_config: form.parser_config.trim() ? JSON.parse(form.parser_config) : null };
}
