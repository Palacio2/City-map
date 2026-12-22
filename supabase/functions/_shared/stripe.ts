import Stripe from 'npm:stripe@22.6.0';

/** One Stripe client configuration for every function. */
export function stripeClient(): Stripe {
  const key = Deno.env.get('STRIPE_SECRET_KEY');
  if (!key) throw new Error('Stripe is not configured');
  return new Stripe(key, {
    apiVersion: '2026-08-26.dahlia', httpClient: Stripe.createFetchHttpClient(), timeout: 20_000, maxNetworkRetries: 1,
  });
}
