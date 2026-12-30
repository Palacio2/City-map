import { z } from 'zod/mini';
export const PaymentResponseSchema = z.object({
  sessionId: z.string().check(z.regex(/^cs_[A-Za-z0-9_]+$/)),
  completed: z.boolean(),
  url: z.nullable(z.url()),
}).check(z.refine((value) =>
  value.completed ? value.url === null : value.url !== null && isStripeCheckoutUrl(value.url)
));
function isStripeCheckoutUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && url.hostname === 'checkout.stripe.com' && !url.port &&
      !url.username && !url.password;
  } catch {
    return false;
  }
}
export const CheckoutStatusSchema = z.object({
  sessionId: z.string(),
  status: z.enum(['open', 'complete', 'expired']),
  paymentStatus: z.enum(['paid', 'unpaid', 'no_payment_required']),
  confirmed: z.boolean(),
  access: z._default(z.boolean(), false),
});
