import { requireAction } from '../../../shared/authorization.ts';
import { objectValue, requiredId, rows, serveAdmin } from '../_shared/admin.ts';
import type { TablesInsert, TablesUpdate } from '../_shared/dbTypes.ts';
import { RequestError } from '../_shared/request.ts';

serveAdmin(async ({ access, body: { action, payload } }) => {
  requireAction(access, 'scraper');
  const rules = access.supabaseAdmin.from('scraper_rules');
  switch (action) {
    case 'getRules':
      return { data: await rows(rules.select('*').order('created_at')) ?? [] };
    case 'insertRule':
      requireAction(access, 'scraper.add_rule');
      return { data: await rows(rules.insert([objectValue(payload) as unknown as TablesInsert<'scraper_rules'>]).select().single()) };
    case 'updateRule': {
      requireAction(access, 'scraper.edit_rule');
      const rule = objectValue(payload);
      return { data: await rows(rules.update(rule as TablesUpdate<'scraper_rules'>).eq('id', requiredId(rule.id)).select().single()) };
    }
    case 'deleteRule':
      requireAction(access, 'scraper.delete_rule');
      await rows(rules.delete().eq('id', requiredId(objectValue(payload).id)));
      return { success: true };
    default: throw new RequestError('Unknown action');
  }
}, { unavailable: 'Scraper rules unavailable' });
