import { RequestError } from '../_shared/request.ts';

export interface Attempt {
  user_id: string;
  customer_id: string | null;
  attempt_id: string;
  attempt_created_at: string;
  plan_key: string;
  price_id: string;
  promotion_id: string | null;
  session_id: string | null;
  lease_token: string;
}
export interface Session {
  id: string;
  status: string | null;
  url: string | null;
  customer: string | null;
  subscription: string | null;
  payment_status: string;
  metadata: Record<string, string> | null;
  allow_promotion_codes?: boolean | null;
}
/** A refusal the page explains; `code` is its translation key. */
export class CheckoutError extends RequestError {
  readonly code: string;
  constructor(code: string, status = 409) { super(code, status); this.code = code; }
}
export interface CheckoutDependencies {
  claim(userId: string, plan: string, price: string, promotion: string | null): Promise<Attempt | { busy: true }>;
  save(
    attempt: Attempt,
    patch: { customer?: string; session?: string; plan?: string; price?: string; promotion?: string | null },
  ): Promise<Attempt>;
  release(attempt: Attempt): Promise<void>;
  ensureNoExistingSubscription(userId: string, customerId: string | null): Promise<void>;
  createCustomer(userId: string, key: string): Promise<string>;
  retrieveSession(id: string): Promise<Session>;
  expireSession(id: string): Promise<Session>;
  subscriptionStatus(id: string): Promise<string>;
  createSession(attempt: Attempt): Promise<Session>;
  /** The session Stripe created for this attempt, if any. */
  findSession(attempt: Attempt): Promise<Session | null>;
  /** Stripe definitely refused the request, so nothing was created. */
  isRejection(error: unknown): boolean;
  now(): number;
}
/** The subscription exists, but its last payment failed: it needs payment, not a second purchase. */
export const isOverdue = (status: string) => ['past_due', 'unpaid', 'paused'].includes(status);
export const isTerminal = (status: string) => ['canceled', 'incomplete_expired'].includes(status);
export function assertSessionOwner(session: Session, userId: string, customerId?: string | null) {
  if (
    session.metadata?.app !== 'city-map' || session.metadata?.user_id !== userId ||
    (customerId && session.customer !== customerId)
  ) throw new CheckoutError('payment.errors.checkout_owner', 403);
}
function result(session: Session) {
  if (session.status === 'complete') return { sessionId: session.id, completed: true, url: null };
  if (session.status !== 'open' || !session.url) {
    throw new CheckoutError('payment.errors.checkout_unavailable');
  }
  const url = new URL(session.url);
  if (
    url.protocol !== 'https:' || url.hostname !== 'checkout.stripe.com' || url.username ||
    url.password || url.port
  ) throw new Error('Invalid checkout URL');
  return { sessionId: session.id, completed: false, url: session.url };
}
// Longer than any creation request can still be running (lease 90 s, Stripe timeout 20 s with one retry).
const SETTLED_MS = 10 * 60_000;
// Stripe forgets idempotency keys after 24 hours; stop reusing one well before that.
const KEY_REUSE_MS = 22 * 3600_000;

export async function startCheckout(
  deps: CheckoutDependencies,
  userId: string,
  plan: string,
  price: string,
  promotion: string | null = null,
) {
  const claimed = await deps.claim(userId, plan, price, promotion);
  if ('busy' in claimed) throw new CheckoutError('payment.errors.checkout_busy', 503);
  let attempt = claimed;
  const matches = () => attempt.plan_key === plan && attempt.price_id === price && attempt.promotion_id === promotion;
  try {
    // A session is only ever requested after the customer is saved, so an attempt without
    // both ids either created nothing or created a session that Stripe can show us.
    if (!attempt.session_id && attempt.customer_id) {
      const created = await deps.findSession(attempt);
      if (created) attempt = await deps.save(attempt, { session: created.id });
    }
    if (attempt.session_id) {
      let previous = await deps.retrieveSession(attempt.session_id);
      assertSessionOwner(previous, userId, attempt.customer_id);
      if (previous.status === 'complete') {
        const status = previous.subscription ? await deps.subscriptionStatus(previous.subscription) : 'active';
        if (isOverdue(status)) throw new CheckoutError('payment.errors.payment_past_due');
        if (!isTerminal(status)) return result(previous);
      } else if (previous.status === 'open') {
        if (matches() && previous.allow_promotion_codes !== true) {
          await deps.ensureNoExistingSubscription(userId, attempt.customer_id);
          return result(previous);
        }
        // Expiration is atomic at Stripe: if checkout completed concurrently this
        // fails, and no second session is created. The next request re-reads it.
        previous = await deps.expireSession(previous.id);
        if (previous.status !== 'expired') {
          throw new CheckoutError('payment.errors.checkout_busy', 503);
        }
      } else if (previous.status !== 'expired') throw new Error('Unknown checkout state');
      attempt = await deps.save(attempt, { plan, price, promotion });
    }
    const age = deps.now() - Date.parse(attempt.attempt_created_at);
    if (!Number.isFinite(age) || age < -60_000) throw new CheckoutError('payment.errors.checkout_reconciliation');
    if (!matches() || age >= KEY_REUSE_MS) {
      // Stripe has no session for this attempt. Replace it once a lost request cannot still be running.
      if (attempt.customer_id && age < SETTLED_MS) throw new CheckoutError('payment.errors.checkout_resume_original');
      attempt = await deps.save(attempt, { plan, price, promotion });
    }
    await deps.ensureNoExistingSubscription(userId, attempt.customer_id);
    if (!attempt.customer_id) {
      const customer = await deps.createCustomer(userId, 'city-map:customer:' + attempt.attempt_id);
      attempt = await deps.save(attempt, { customer });
    }
    let session: Session;
    try {
      session = await deps.createSession(attempt);
    } catch (error) {
      // The key would replay the same refusal, so the next try needs a new attempt.
      if (deps.isRejection(error)) attempt = await deps.save(attempt, { plan, price, promotion });
      throw error;
    }
    assertSessionOwner(session, userId, attempt.customer_id);
    await deps.save(attempt, { session: session.id });
    return result(session);
  } finally {
    await deps.release(attempt);
  }
}
