import Stripe from 'npm:stripe@22.6.0';
import { objectValue, requireTab, serveAdmin } from '../_shared/admin.ts';
import { PromoError, promoProducts } from '../_shared/promotionScope.ts';
import { GiftError, manageGift } from './gifts.ts';
import { managePromo } from './promos.ts';
import { reconcilePromoOperations } from './reconcile.ts';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY')!, {
  apiVersion: '2026-08-26.dahlia',
  httpClient: Stripe.createFetchHttpClient(),
  timeout: 20_000,
  maxNetworkRetries: 1,
});

serveAdmin(async ({ access, body: { action, payload: rawPayload } }) => {
  const { user, supabaseAdmin } = access;
  const payload = objectValue(rawPayload, 'request');
  switch (action) {
    case 'revoke_subscription':
      throw new GiftError('Use revoke_gift for gifts; paid billing must be canceled through Stripe', 410);
    case 'grant_subscription':
    case 'revoke_gift':
      requireTab(access, 'users.gift_sub');
      return manageGift(action, payload, access);
    case 'create_promo':
    case 'list_promos':
    case 'delete_promo':
      requireTab(access, 'users.promo_codes');
      break;
    default: throw new PromoError('Unknown action');
  }

  const products = promoProducts(Deno.env.get('STRIPE_CITY_MAP_PRODUCT_IDS'));
  const complete = async (key: string, result: Record<string, unknown>) => {
    const { error } = await supabaseAdmin.rpc('complete_promo_operation', { p_actor: user.id, p_key: key, p_result: result });
    if (error) throw new PromoError('Promotion changed, but audit confirmation is pending; retry the same request', 503);
  };
  const begin = async (key: string, operation: string, promo: Record<string, unknown>) => {
    const { data, error } = await supabaseAdmin.rpc('prepare_promo_operation', {
      p_actor: user.id, p_key: key, p_action: operation, p_payload: promo,
    });
    if (error?.code === 'CM409') throw new PromoError('Promotion request conflict or reconciliation required', 409);
    if (error) throw new PromoError('Unable to record promotion request', 503);
    return data;
  };
  const result = await managePromo(stripe, action, payload, products, { begin, complete });
  if (action === 'list_promos') {
    try {
      const { data: pending, error } = await supabaseAdmin.rpc('pending_promo_operations', { p_actor: user.id });
      if (!error && Array.isArray(pending)) await reconcilePromoOperations(stripe, products, pending, complete);
    } catch { /* Deferred reconciliation must not hide the promotion list. */ }
  }
  return result;
}, { unavailable: 'Promotion service unavailable' });
