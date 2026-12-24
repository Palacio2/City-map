import type { Language } from '@shared/languages';

// From schemas/adminSchemas.ts
export interface FieldConfigItem {
  id: string;
  field_code: string;
  admin_label: string;
  /** Names shown to visitors, by language. */
  labels?: Partial<Record<Language, string>> | null;
  icon: string;
  data_type: 'integer' | 'numeric' | 'boolean' | 'text';
  ui_group: string;
  source_type: 'osm' | 'scraper' | 'api' | 'gus' | 'rcn' | 'calculated' | 'manual';
  ui_component: 'input_number' | 'input_text' | 'checkbox' | 'select' | 'textarea';
  parser_config: Record<string, unknown> | null;
  is_visible_table: boolean;
  is_visible_form: boolean;
  sort_order: number;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface FieldGroupItem {
  id: string;
  label_key: string;
  icon?: string;
  bg_color?: string;
  sort_order: number;
}

// From schemas/scraperRuleSchema.ts
