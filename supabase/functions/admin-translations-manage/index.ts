import { requireAction } from '../../../shared/authorization.ts';
import { isLanguage, type Language } from '../../../shared/languages.ts';
import { objectValue, requiredId, rows, serveAdmin } from '../_shared/admin.ts';
import { collectPages } from '../_shared/pagination.ts';
import { RequestError } from '../_shared/request.ts';

const MAX_DELETE = 999;

/** Only the texts can be written: an update must not rename a key or touch service columns. */
function texts(value: unknown) {
  const entries = Object.entries(objectValue(value, 'translation')).filter(([key]) => key !== 'translation_key');
  if (!entries.length || entries.some(([key, text]) => !isLanguage(key) || (text !== null && typeof text !== 'string'))) {
    throw new RequestError('Invalid translation');
  }
  return Object.fromEntries(entries) as Partial<Record<Language, string | null>>;
}
function translationKey(value: unknown) {
  if (typeof value !== 'string' || !/^\S{1,200}$/.test(value)) throw new RequestError('Invalid translation key');
  return value;
}

serveAdmin(async ({ access, body: { action, payload } }) => {
  const { supabaseAdmin } = access;
  const translations = supabaseAdmin.from('translations');
  switch (action) {
    case 'get_all':
      requireAction(access, 'translations');
      return { data: await collectPages(async (offset, size) => await rows(supabaseAdmin.from('translations')
        .select('*').order('translation_key').range(offset, offset + size - 1)) ?? []) };
    case 'insert':
      requireAction(access, 'translations.add');
      await rows(translations.insert([{ ...texts(payload), translation_key: translationKey(objectValue(payload).translation_key) }]));
      break;
    case 'update': {
      requireAction(access, 'translations.edit');
      const { key, updates } = objectValue(payload);
      await rows(translations.update(texts(updates)).eq('translation_key', requiredId(key, 'key')));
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
