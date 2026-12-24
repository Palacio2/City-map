import { requireAction } from '../../../shared/authorization.ts';
import { objectValue, serveAdmin } from '../_shared/admin.ts';
import type { JsonObject } from '../_shared/dbTypes.ts';
import { planProducts, PromoError } from '../_shared/promotionScope.ts';
import { planPrices } from '../_shared/planPrices.ts';
import { stripeClient } from '../_shared/stripe.ts';
import { GiftError, manageGift } from './gifts.ts';
import { managePromo } from './promos.ts';
import { type PendingPromoOperation, reconcilePromoOperations } from './reconcile.ts';

const stripe = stripeClient();

serveAdmin(async ({ access, body: { action, payload: rawPayload } }) => {
  const { user, supabaseAdmin } = access;
  const payload = objectValue(rawPayload, 'request');
  switch (action) {
    case 'revoke_subscription':
      throw new GiftError('Use revoke_gift for gifts; paid billing must be canceled through Stripe', 410);
    case 'grant_subscription':
    case 'revoke_gift':
      requireAction(access, 'users.gift_sub');
      return manageGift(action, payload, access);
    case 'create_promo':
    case 'list_promos':
    case 'delete_promo':
      requireAction(access, 'users.promo_codes');
      break;
    default: throw new PromoError('Unknown action');
  }

  const products = await planProducts(stripe, Object.values(planPrices()));
  const complete = async (key: string, result: JsonObject) => {
    const { error } = await supabaseAdmin.rpc('complete_promo_operation', { p_actor: user.id, p_key: key, p_result: result });
    if (error) throw new PromoError('Promotion changed, but audit confirmation is pending; retry the same request', 503);
  };
  const begin = async (key: string, operation: string, promo: JsonObject) => {
    const { data, error } = await supabaseAdmin.rpc('prepare_promo_operation', {
      p_actor: user.id, p_key: key, p_action: operation, p_payload: promo,
    });
    if (error?.code === 'CM409') throw new PromoError('Promotion request conflict or reconciliation required', 409);
    if (error) throw new PromoError('Unable to record promotion request', 503);
    return data as JsonObject | null;
  };
  const result = await managePromo(stripe, action, payload, products, { begin, complete });
  if (action === 'list_promos') {
    try {
      const { data: pending, error } = await supabaseAdmin.rpc('pending_promo_operations', { p_actor: user.id });
      if (!error && Array.isArray(pending)) await reconcilePromoOperations(stripe, products, pending as PendingPromoOperation[], complete);
    } catch { /* Deferred reconciliation must not hide the promotion list. */ }
  }
  return result;
}, { unavailable: 'Promotion service unavailable' });
