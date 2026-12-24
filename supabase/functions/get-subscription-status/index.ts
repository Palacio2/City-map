import { ACTIVE_STATUSES, RENEWABLE_STATUSES } from '../../../shared/planRules.ts';
import { errorDetails } from '../_shared/errorDetails.ts';
import { serveJson } from '../_shared/http.ts';
import { getDistrictDataClient, requireUser } from '../_shared/security.ts';
import { stripeClient } from '../_shared/stripe.ts';
import { subscriptionState, type SubscriptionRow } from '../_shared/subscriptionState.ts';
import { syncDependencies, syncNow } from '../_shared/subscriptionSync.ts';

const MAX_SUBSCRIPTIONS = 500;
const MAX_SYNCED = 3;

/** An active subscription past its end means that the renewal event is late or lost. */
const isOverdue = (row: SubscriptionRow) => /^SUB_sub_[A-Za-z0-9]+$/.test(row.payment_id ?? '')
  && ACTIVE_STATUSES.includes(row.status) && Date.parse(row.ends_at ?? '') <= Date.now();

serveJson(async req => {
  const { user, db } = await requireUser(req);
  const read = async (): Promise<SubscriptionRow[]> => {
    const { data, error } = await db.from('user_subscriptions')
      .select('id, plan_name, starts_at, ends_at, status, payment_id, cancel_at')
      .eq('user_id', user.id)
      .in('status', RENEWABLE_STATUSES)
      .limit(MAX_SUBSCRIPTIONS + 1);
    if (error) throw error;
    if (!data || data.length > MAX_SUBSCRIPTIONS) throw new Error('Subscription reconciliation required');
    return data;
  };
  const rows = await read();
  const overdue = rows.filter(isOverdue).slice(0, MAX_SYNCED);
  if (!overdue.length) return subscriptionState(rows);
  try {
    const deps = syncDependencies(stripeClient(), getDistrictDataClient());
    for (const row of overdue) await syncNow(deps, row.payment_id!.slice(4));
    return subscriptionState(await read());
  } catch (error) {
    // Without Stripe the last known dates decide, so nothing is opened by mistake.
    console.error('Subscription sync failed', errorDetails(error));
    return subscriptionState(rows);
  }
}, { methods: ['GET', 'POST'], unavailable: 'Subscription status unavailable' });
