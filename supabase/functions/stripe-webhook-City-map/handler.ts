import { errorDetails } from '../_shared/errorDetails.ts';
import { eventSubscriptionId, object } from '../_shared/stripeSubscription.ts';
import { syncSubscription, type SyncDependencies } from '../_shared/subscriptionSync.ts';

export interface WebhookDependencies extends SyncDependencies {
  verify(body: string, signature: string): Promise<unknown>;
  /** Cancels the City-map subscription whose latest payment was returned in full; null when it is not ours. */
  endRefunded(paymentIntentId: string): Promise<string | null>;
}
export function createWebhookHandler(deps: WebhookDependencies) {
  return async (req: Request): Promise<Response> => {
    if (req.method !== 'POST') return new Response('Method not allowed', { status: 405, headers: { Allow: 'POST' } });
    const signature = req.headers.get('stripe-signature');
    if (!signature) return new Response('Missing signature', { status: 400 });
    let event;
    try { event = object(await deps.verify(await req.text(), signature)); }
    catch { return new Response('Invalid signature', { status: 400 }); }
    try {
      if (event.livemode !== deps.livemode) throw new Error('Stripe mode mismatch');
      if (typeof event.id !== 'string' || !/^evt_[A-Za-z0-9]+$/.test(event.id) || typeof event.type !== 'string') throw new Error('Invalid event');
      const payload = object(object(event.data).object);
      let subscriptionId = eventSubscriptionId(event.type, payload);
      if (event.type === 'charge.refunded' && payload.refunded === true && typeof payload.payment_intent === 'string') {
        subscriptionId = await deps.endRefunded(payload.payment_intent);
      }
      if (!subscriptionId) return Response.json({ received: true, ignored: true });
      const { state } = await syncSubscription(deps, event.id, subscriptionId, event.type);
      if (state === 'busy') return new Response('Retry later', { status: 503, headers: { 'Retry-After': '5' } });
      return Response.json(state === 'duplicate' ? { received: true, duplicate: true } : { received: true });
    } catch (error) {
      // Do not echo payloads, customer data or provider errors.
      console.error('Stripe webhook reconciliation failed', errorDetails(error));
      return new Response('Webhook processing failed', { status: 500 });
    }
  };
}
