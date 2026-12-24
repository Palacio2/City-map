import { expect, it } from 'vitest';
import { isValidJson, toFieldForm, toFieldPayload } from './fieldForm';
import type { FieldRow } from '../types';

const row = {
  id: '1', field_code: 'parks', admin_label: 'Parks', icon: 'P', data_type: 'integer', ui_group: 'g', source_type: 'osm',
  ui_component: 'input_number', sort_order: 3, parser_config: null,
  is_active: null, is_visible_table: true, is_visible_form: null, is_premium: null,
} as unknown as FieldRow;

it('keeps an absent parser config absent when the field is saved', () => {
  expect(toFieldPayload(toFieldForm(row)).parser_config).toBeNull();
});

it('sends booleans for flags that are null in the database', () => {
  expect(toFieldPayload(toFieldForm(row))).toMatchObject({
    is_active: false, is_visible_table: true, is_visible_form: false, is_premium: false, is_realtor_only: false,
  });
});

it('round-trips a parser config', () => {
  const config = { source: 'osm', osm: { filters: [] } };
  expect(toFieldPayload(toFieldForm({ ...row, parser_config: config })).parser_config).toEqual(config);
});

it('shows older source and type names as the options of the form', () => {
  const form = toFieldForm({ ...row, source_type: 'osm_pbf', data_type: 'number' } as unknown as FieldRow);
  expect(form).toMatchObject({ source_type: 'osm', data_type: 'numeric' });
});

it('treats an empty parser config as valid and absent', () => {
  expect(isValidJson(' ')).toBe(true);
  expect(isValidJson('{')).toBe(false);
});

it('keeps the names for visitors and picks the input that fits the type', () => {
  const labels = { uk: 'Парки', en: 'Parks', pl: 'Parki' };
  expect(toFieldPayload(toFieldForm({ ...row, labels }))).toMatchObject({ labels, ui_component: 'input_number' });
  expect(toFieldPayload({ ...toFieldForm(row), data_type: 'text' }).ui_component).toBe('input_text');
  expect(toFieldForm(row).labels).toEqual({ uk: '', en: '', pl: '' });
});
