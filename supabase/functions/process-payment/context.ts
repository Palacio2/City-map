import { createClient } from 'npm:@supabase/supabase-js@2.112.2';
import { secretKey } from '../_shared/keys.ts';
import { planPrices, plansByPrice } from '../_shared/planPrices.ts';
import { stripeClient } from '../_shared/stripe.ts';

function required(name: string) {
  const value = Deno.env.get(name);
  if (!value) throw new Error('Missing configuration: ' + name);
  return value;
}
export const stripe = stripeClient();
export const db = createClient(required('SUPABASE_URL'), secretKey());
export const origin = new URL(Deno.env.get('APP_URL') || 'https://city-map-alpha.vercel.app').origin;
if (!origin.startsWith('https://')) throw new Error('APP_URL must use HTTPS');
export const prices: Record<string, string> = planPrices();
/** Current and earlier prices: an old subscription keeps the price it was bought for. */
export const knownPrices = plansByPrice();
export const reference = (value: string | { id: string } | null): string | null =>
  typeof value === 'string' ? value : value?.id ?? null;
