import type Stripe from 'npm:stripe@22.6.0';
import type { Db, Json } from './dbTypes.ts';
import { plansByPrice } from './planPrices.ts';
import { object, subscriptionRecord } from './stripeSubscription.ts';

type RecordData = ReturnType<typeof subscriptionRecord>;
export interface SyncDependencies {
  claim(eventId: string, subscriptionId: string): Promise<{ state: string; token?: string }>;
  retrieve(subscriptionId: string): Promise<unknown>;
  owner(subscriptionId: string): Promise<string | null>;
  finish(eventId: string, subscriptionId: string, type: string, token: string, record: RecordData): Promise<void>;
  release(subscriptionId: string, token: string): Promise<void>;
  prices: Record<string, string>;
  livemode: boolean;
}

export function syncDependencies(stripe: Stripe, db: Db): SyncDependencies {
  const mode = /^(?:sk|rk)_(live|test)_/.exec(Deno.env.get('STRIPE_SECRET_KEY') ?? '')?.[1];
  if (!mode) throw new Error('Unsupported Stripe key mode');
  const done = async <T>(query: PromiseLike<{ data: T; error: unknown }>) => {
    const { data, error } = await query;
    if (error) throw error;
    return data;
  };
  return {
    prices: plansByPrice(), livemode: mode === 'live',
    claim: async (eventId, subscriptionId) =>
      await done(db.rpc('claim_stripe_webhook', { p_event_id: eventId, p_subscription_id: subscriptionId })) as { state: string; token?: string },
    retrieve: subscriptionId => stripe.subscriptions.retrieve(subscriptionId),
    owner: subscriptionId => done(db.rpc('billing_subscription_owner', { p_subscription_id: subscriptionId })),
    finish: async (eventId, subscriptionId, type, token, record) => {
      await done(db.rpc('finish_stripe_webhook', { p_event_id: eventId, p_subscription_id: subscriptionId, p_event_type: type, p_token: token, p_record: record as Json }));
    },
    release: async (subscriptionId, token) => {
      await done(db.rpc('release_stripe_webhook', { p_subscription_id: subscriptionId, p_token: token }));
    },
  };
}

/** Copies the current state of one Stripe subscription to the database, one worker at a time. */
export async function syncSubscription(deps: SyncDependencies, eventId: string, subscriptionId: string, type: string) {
  const claim = await deps.claim(eventId, subscriptionId);
  if (claim.state === 'duplicate') return { state: 'duplicate' as const };
  if (claim.state !== 'claimed' || !claim.token) return { state: 'busy' as const };
  try {
    // Read after taking the per-subscription lease: even an old invoice event
    // reconciles current Stripe state instead of replaying stale access.
    const current = await deps.retrieve(subscriptionId);
    if (object(current).id !== subscriptionId || object(current).livemode !== deps.livemode) throw new Error('Stripe object mismatch');
    const record = subscriptionRecord(current, deps.prices, await deps.owner(subscriptionId));
    await deps.finish(eventId, subscriptionId, type, claim.token, record);
    return { state: 'done' as const, record };
  } catch (error) {
    try { await deps.release(subscriptionId, claim.token); } catch { /* Lease expiry permits retry after a database outage. */ }
    throw error;
  }
}

/** The same without a Stripe event: the event may be late or lost. */
export const syncNow = (deps: SyncDependencies, subscriptionId: string) =>
  syncSubscription(deps, 'evt_sync' + crypto.randomUUID().replaceAll('-', ''), subscriptionId, 'city-map.sync');
