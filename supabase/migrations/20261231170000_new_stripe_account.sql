-- KVARTAL. has a Stripe account of its own. The records below point to objects of the old shared account, which the new key
-- cannot read: they would break the payment history, a new purchase and the deletion of an account. All of them are test
-- purchases. Accounts, gifts and districts are not touched. Apply together with the new STRIPE_* secrets.
delete from public.user_subscriptions where payment_id like 'SUB\_%';
delete from public.billing_checkout_state;
delete from public.stripe_webhook_receipts;
delete from public.stripe_subscription_locks;
