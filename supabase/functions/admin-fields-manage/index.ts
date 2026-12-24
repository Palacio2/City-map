import { requireAction } from '../../../shared/authorization.ts';
import { LANGUAGES } from '../../../shared/languages.ts';
import { objectValue, requiredId, rows, serveAdmin } from '../_shared/admin.ts';
import type { TablesInsert } from '../_shared/dbTypes.ts';
import { RequestError } from '../_shared/request.ts';

const FLAGS = ['is_active', 'is_premium', 'is_realtor_only', 'is_visible_form', 'is_visible_table'];
const DATA_TYPES = ['integer', 'number', 'numeric', 'float', 'boolean', 'text'];

function validField(value: unknown, creating: boolean) {
  const field = objectValue(value, 'field');
  if ((creating || 'field_code' in field) && (typeof field.field_code !== 'string' || !/^[a-z][a-z0-9_]*$/.test(field.field_code))) throw new RequestError('Invalid field code');
  if ((creating || 'ui_group' in field) && (typeof field.ui_group !== 'string' || !field.ui_group.trim())) throw new RequestError('Field group is required');
  if (FLAGS.some(flag => flag in field && typeof field[flag] !== 'boolean')) throw new RequestError('Invalid field flag');
  if ('data_type' in field && !DATA_TYPES.includes(String(field.data_type))) throw new RequestError('Invalid field type');
  if (creating || 'labels' in field) {
    const labels = objectValue(field.labels, 'field names');
    if (Object.keys(labels).length !== LANGUAGES.length || LANGUAGES.some(language => {
      const name = labels[language];
      return typeof name !== 'string' || !name.trim() || name.length > 80;
    })) throw new RequestError('A name in every language is required');
  }
  // The database adds the column for a new code and rejects reserved codes and missing required values.
  return field as unknown as TablesInsert<'fields_config'>;
}

serveAdmin(async ({ access, body: { action, payload } }) => {
  const { supabaseAdmin } = access;
  const fields = supabaseAdmin.from('fields_config');
  switch (action) {
    case 'get_fields':
    case 'get_groups':
      requireAction(access, 'fields');
      return { data: await rows((action === 'get_fields' ? fields : supabaseAdmin.from('field_groups')).select('*').order('sort_order')) };
    case 'create_field':
      requireAction(access, 'fields.add');
      await rows(fields.insert([validField(payload, true)]));
      break;
    case 'update_field': {
      requireAction(access, 'fields.edit');
      const { id, updates } = objectValue(payload);
      await rows(fields.update(validField(updates, false)).eq('id', requiredId(id)));
      break;
    }
    case 'delete_field':
      requireAction(access, 'fields.delete');
      await rows(fields.delete().eq('id', requiredId(objectValue(payload).id)));
      break;
    default: throw new RequestError('Unknown action');
  }
  return { success: true };
}, { unavailable: 'Fields unavailable' });
