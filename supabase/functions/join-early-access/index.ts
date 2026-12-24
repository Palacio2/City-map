import { EMAIL_SIGNUP_ENABLED } from '../../../shared/siteConfig.ts';
import { nullable } from '../_shared/dbTypes.ts';
import { serverClient } from '../_shared/db.ts';
import { serveJson } from '../_shared/http.ts';
import { isAnonymousAuthorization } from '../_shared/keys.ts';
import { readJsonObject, RequestError } from '../_shared/request.ts';
import { requireUser } from '../_shared/security.ts';
import { earlyAccessRequest } from './validation.ts';

serveJson(async req => {
  if (!EMAIL_SIGNUP_ENABLED) throw new RequestError('Sign-up is closed', 403);
  const header = req.headers.get('Authorization');
  const userId = header && !isAnonymousAuthorization(header) ? (await requireUser(req)).user.id : null;
  const { isBot, ...input } = earlyAccessRequest(await readJsonObject(req, 8192));
  if (isBot) return { success: true };

  const { data: accepted, error } = await serverClient().rpc('join_early_access', {
    p_email: input.email, p_user: nullable(userId), p_plan: nullable(input.plan), p_note: nullable(input.note), p_language: input.language,
  });
  if (error) throw error;
  if (accepted !== true) throw new RequestError('Too many requests. Please try again later.', 429);
  // The same answer for a new and a known address: the form must not reveal who has signed up.
  return { success: true };
}, { unavailable: 'Sign-up unavailable' });
