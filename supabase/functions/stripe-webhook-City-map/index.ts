import { secretKey } from '../_shared/keys.ts';
import { createClient } from 'npm:@supabase/supabase-js@2.112.2';
import Stripe from 'npm:stripe@22.6.0';
import { plansByPrice } from '../_shared/planPrices.ts';
import { stripeClient } from '../_shared/stripe.ts';
import { createWebhookHandler } from './handler.ts';

function required(name: string): string {
  const value = Deno.env.get(name);
  if (!value) throw new Error('Missing configuration: ' + name);
  return value;
}
const mode = /^(?:sk|rk)_(live|test)_/.exec(required('STRIPE_SECRET_KEY'))?.[1];
if (!mode) throw new Error('Unsupported Stripe key mode');
const stripe = stripeClient();
const secret = required('STRIPE_WEBHOOK_SECRET_CITY_MAP');
const cryptoProvider = Stripe.createSubtleCryptoProvider();
const db = createClient(required('SUPABASE_URL'), secretKey());
async function rpc(name: string, args: Record<string, unknown>) {
  const { data, error } = await db.rpc(name, args);
  if (error) throw error;
  return data;
}
Deno.serve(createWebhookHandler({
  prices: plansByPrice(), livemode: mode === 'live',
  verify: (body, signature) => stripe.webhooks.constructEventAsync(body, signature, secret, undefined, cryptoProvider),
  claim: (eventId, subscriptionId) => rpc('claim_stripe_webhook', { p_event_id: eventId, p_subscription_id: subscriptionId }),
  retrieve: subscriptionId => stripe.subscriptions.retrieve(subscriptionId),
  owner: async subscriptionId => {
    return await rpc('billing_subscription_owner', {p_subscription_id:subscriptionId});
  },
  finish: async (eventId, subscriptionId, type, token, record) => {
    await rpc('finish_stripe_webhook', { p_event_id: eventId, p_subscription_id: subscriptionId, p_event_type: type, p_token: token, p_record: record });
  },
  release: async (subscriptionId, token) => { await rpc('release_stripe_webhook', { p_subscription_id: subscriptionId, p_token: token }); },
}));
