import { requireAction } from '../../../shared/authorization.js';
import { objectValue, requiredId, rows, serveAdmin } from '../_shared/admin.ts';
import { collectPages } from '../_shared/pagination.ts';
import { RequestError } from '../_shared/request.ts';

const MAX_DELETE = 999;

serveAdmin(async ({ access, body: { action, payload } }) => {
  const { supabaseAdmin } = access;
  const translations = supabaseAdmin.from('translations');
  switch (action) {
    case 'get_all':
      requireAction(access, 'translations');
      return { data: await collectPages<unknown>(async (offset, size) => await rows(supabaseAdmin.from('translations')
        .select('*').order('translation_key').range(offset, offset + size - 1)) ?? []) };
    case 'insert':
      requireAction(access, 'translations.add');
      await rows(translations.insert([objectValue(payload)]));
      break;
    case 'update': {
      requireAction(access, 'translations.edit');
      const { key, updates } = objectValue(payload);
      await rows(translations.update(objectValue(updates, 'updates')).eq('translation_key', requiredId(key, 'key')));
      break;
    }
    case 'delete':
      requireAction(access, 'translations.delete');
      await rows(translations.delete().eq('translation_key', requiredId(objectValue(payload).key, 'key')));
      break;
    case 'delete_many': {
      requireAction(access, 'translations.delete');
      const { keys } = objectValue(payload);
      if (!Array.isArray(keys) || !keys.length || keys.length > MAX_DELETE) throw new RequestError('Invalid translation keys');
      await rows(translations.delete().in('translation_key', keys.map(String)));
      break;
    }
    default: throw new RequestError('Unknown action');
  }
  return { success: true };
}, { maxBytes: 262_144, unavailable: 'Translations unavailable' });
