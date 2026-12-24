import { DEFAULT_LANGUAGE, isLanguage } from '../../../shared/languages.ts';
import { PAID_PLANS, isPaidPlan } from '../../../shared/planRules.ts';
import { RequestError } from '../_shared/request.ts';

const MAX_NOTE = 1000;

export function earlyAccessRequest(body: Record<string, unknown>) {
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new RequestError('Invalid email');
  if (body.consent_accepted !== true) throw new RequestError('Consent is required');
  if (body.plan != null && !isPaidPlan(body.plan)) throw new RequestError('Invalid plan, expected ' + PAID_PLANS.join(', '));
  if (body.note != null && (typeof body.note !== 'string' || body.note.length > MAX_NOTE)) throw new RequestError('Invalid note');
  return {
    email,
    plan: isPaidPlan(body.plan) ? body.plan : null,
    note: typeof body.note === 'string' && body.note.trim() ? body.note.trim() : null,
    language: isLanguage(body.language) ? body.language : DEFAULT_LANGUAGE,
    // A field hidden from people; only automatic form fillers complete it.
    isBot: typeof body.website === 'string' && body.website !== '',
  };
}
