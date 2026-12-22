import { objectValue, requiredId, requireTab, rows, serveAdmin } from '../_shared/admin.ts';
import { RequestError } from '../_shared/request.ts';

serveAdmin(async ({ access, body: { action, payload } }) => {
  requireTab(access, 'scraper');
  const rules = access.supabaseAdmin.from('scraper_rules');
  switch (action) {
    case 'getRules':
      return { data: await rows(rules.select('*').order('created_at')) ?? [] };
    case 'insertRule':
      requireTab(access, 'scraper.add_rule');
      return { data: await rows(rules.insert([objectValue(payload)]).select().single()) };
    case 'updateRule': {
      requireTab(access, 'scraper.edit_rule');
      const rule = objectValue(payload);
      return { data: await rows(rules.update(rule).eq('id', requiredId(rule.id)).select().single()) };
    }
    case 'deleteRule':
      requireTab(access, 'scraper.delete_rule');
      await rows(rules.delete().eq('id', requiredId(objectValue(payload).id)));
      return { success: true };
    default: throw new RequestError('Unknown action');
  }
}, { unavailable: 'Scraper rules unavailable' });
