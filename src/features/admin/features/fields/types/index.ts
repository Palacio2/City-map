import type { Language } from '@shared/languages';
import type { FieldConfigItem } from '@/features/admin/core/types/schemas.types';

/** A stored field. The access flags are nullable in the database. */
export type FieldRow = FieldConfigItem & {
    is_premium?: boolean | null;
    is_realtor_only?: boolean | null;
};

/** The edited field; parser_config is the raw JSON text. */
export interface FieldFormData {
    id?: string;
    field_code: string;
    admin_label: string;
    labels: Record<Language, string>;
    icon: string;
    data_type: string;
    ui_group: string;
    source_type: string;
    parser_config: string;
    ui_component: string;
    is_visible_table: boolean;
    is_visible_form: boolean;
    sort_order: number;
    is_active: boolean;
    is_premium: boolean;
    is_realtor_only: boolean;
}
