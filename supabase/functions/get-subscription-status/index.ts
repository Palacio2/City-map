import { RENEWABLE_STATUSES } from '../../../shared/planRules.ts';
import { serveJson } from '../_shared/http.ts';
import { requireUser } from '../_shared/security.ts';
import { subscriptionState } from '../_shared/subscriptionState.ts';

const MAX_SUBSCRIPTIONS = 500;

serveJson(async req => {
  const { user, db } = await requireUser(req);
  const { data, error } = await db.from('user_subscriptions')
    .select('id, plan_name, starts_at, ends_at, status, payment_id, cancel_at')
    .eq('user_id', user.id)
    .in('status', RENEWABLE_STATUSES)
    .limit(MAX_SUBSCRIPTIONS + 1);
  if (error) throw error;
  if (!data || data.length > MAX_SUBSCRIPTIONS) throw new Error('Subscription reconciliation required');
  return subscriptionState(data);
}, { methods: ['GET', 'POST'], unavailable: 'Subscription status unavailable' });
