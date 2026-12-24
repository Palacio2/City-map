import { secretKey } from '../_shared/keys.ts';
import { createClient } from 'npm:@supabase/supabase-js@2.112.2';
import Stripe from 'npm:stripe@22.6.0';
import { stripeClient } from '../_shared/stripe.ts';
import { syncDependencies } from '../_shared/subscriptionSync.ts';
import { createWebhookHandler } from './handler.ts';
import { endRefundedSubscription } from './refund.ts';

function required(name: string): string {
  const value = Deno.env.get(name);
  if (!value) throw new Error('Missing configuration: ' + name);
  return value;
}
const stripe = stripeClient();
const secret = required('STRIPE_WEBHOOK_SECRET_CITY_MAP');
const cryptoProvider = Stripe.createSubtleCryptoProvider();
const sync = syncDependencies(stripe, createClient(required('SUPABASE_URL'), secretKey()));
Deno.serve(createWebhookHandler({
  ...sync,
  verify: (body, signature) => stripe.webhooks.constructEventAsync(body, signature, secret, undefined, cryptoProvider),
  endRefunded: paymentIntentId => endRefundedSubscription(stripe, sync, paymentIntentId),
}));
