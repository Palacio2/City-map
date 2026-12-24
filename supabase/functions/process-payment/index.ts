import { errorDetails } from '../_shared/errorDetails.ts';
import { json, serveJson } from '../_shared/http.ts';
import { readJsonObject, RequestError } from '../_shared/request.ts';
import { db } from './context.ts';
import { checkoutStatus } from './session.ts';
import { startPayment } from './startPayment.ts';
import { setCancellation, unpaidInvoiceUrl } from './subscription.ts';

type Body = Record<string, unknown>;
/** Only `checkout` is closed while payments are switched off: an earlier payment must stay manageable. */
const actions: Record<string, (userId: string, body: Body) => Promise<unknown>> = {
  status: (userId, body) => checkoutStatus(userId, body.sessionId),
  cancel: (userId, body) => setCancellation(userId, body.subscriptionId, true),
  resume: (userId, body) => setCancellation(userId, body.subscriptionId, false),
  invoice: (userId, body) => unpaidInvoiceUrl(userId, body.subscriptionId),
  checkout: startPayment,
};

serveJson(async req => {
  const auth = req.headers.get('Authorization');
  if (!auth?.startsWith('Bearer ')) throw new RequestError('Unauthorized', 401);
  const { data: { user }, error } = await db.auth.getUser(auth.slice(7));
  if (error || !user) throw new RequestError('Unauthorized', 401);
  const body = await readJsonObject(req, 4096);
  const action = String(body.action);
  // Rejects the retired automatic PaymentIntent contract before any Stripe write.
  if (!Object.hasOwn(actions, action)) throw new RequestError('payment.errors.invalid_request');
  try {
    return await actions[action](user.id, body);
  } catch (reason) {
    if (reason instanceof RequestError) throw reason;
    // The page shows this key; database and Stripe texts stay in the log.
    console.error('Payment operation failed', { action, ...errorDetails(reason) });
    return json({ error: 'payment.errors.create_failed' }, 503);
  }
}, { unavailable: 'payment.errors.create_failed' });
