-- The weekly and Premium plans are gone: a free account has all district data, the only paid plan is the realtor one.
-- Applied before the new functions and site are released; the old ones keep working because payments are switched off.

-- Test subscriptions of the removed plans. Accounts and districts are not touched.
delete from public.user_subscriptions where plan_name <> 'realtor';
delete from public.billing_checkout_state where plan_key <> 'realtor';
update public.early_access_signups set plan = null where plan <> 'realtor';

alter table public.user_subscriptions drop constraint if exists user_subscriptions_plan_name_check;
alter table public.user_subscriptions add constraint user_subscriptions_plan_name_check check (plan_name = 'realtor');
alter table public.billing_checkout_state drop constraint if exists billing_checkout_state_plan_key_check;
alter table public.billing_checkout_state add constraint billing_checkout_state_plan_key_check check (plan_key = 'realtor');
alter table public.early_access_signups drop constraint if exists early_access_signups_plan_check;
alter table public.early_access_signups add constraint early_access_signups_plan_check check (plan = 'realtor');

-- The same functions with a shorter list of plans; replacing a function keeps its grants.
do $$
declare
  signature text;
  body text;
  old_list constant text := 'not in \((''weekly'', ?)?''premium'', ?''realtor''\)';
begin
  foreach signature in array array[
    'public.manage_manual_gift(uuid,uuid,text,text,integer)',
    'public.claim_billing_checkout_unfrozen(uuid,text,text,text)',
    'public.save_billing_checkout(uuid,uuid,text,text,text,text,text)',
    'public.finish_stripe_webhook_live_user(text,text,text,uuid,jsonb)'
  ] loop
    body := pg_get_functiondef(signature::regprocedure);
    if body ~ old_list then
      execute regexp_replace(body, old_list, '<> ''realtor''', 'g');
    elsif body !~ '<> ''realtor''' then
      raise exception 'No list of plans in %', signature;
    end if;
  end loop;
end $$;

comment on column public.fields_config.is_premium is 'Hidden from visitors without an account; a free account sees the field.';
comment on column public.fields_config.is_realtor_only is 'Visible only with the realtor subscription.';

delete from public.translations where translation_key in (
  'subscription.features.all_premium_features',
  'subscription.features.all_weekly_features',
  'subscription.features.basic_rating',
  'subscription.features.compare_tools',
  'subscription.features.district_limit_5',
  'subscription.features.extended_filters',
  'subscription.features.favorites_save',
  'subscription.features.filters_limit_2',
  'subscription.features.financial_stats',
  'subscription.features.growth_tracking',
  'subscription.features.partial_analytics',
  'subscription.features.pdf_export',
  'subscription.features.safety_edu_analytics',
  'subscription.interval.week',
  'subscription.plans.premium.name',
  'subscription.plans.weekly.name',
  'billing.plans.premium.name',
  'billing.plans.weekly.name',
  'early_access.term.premium',
  'early_access.term.realtor',
  'early_access.term.weekly',
  'filter.panel.banner_title',
  'filter.panel.banner_text',
  'filter.panel.view_tariffs',
  'admin_fields.modal.premium_field',
  'admin_users.plans.premium',
  'admin_users.plans.premium_desc',
  'admin_users.plans.realtor',
  'admin_users.plans.realtor_desc',
  'admin_users.tab.filter_premium',
  'admin_users.gift_modal.plan_label',
  'admin_users.gift_modal.replace_btn',
  'admin_users.gift_modal.replace_warning'
);
insert into public.translations as t(translation_key, uk, en, pl) values
  ('subscription.features.all_free_features', 'Усе з безкоштовного акаунта', 'Everything in the free account', 'Wszystko z darmowego konta'),
  ('subscription.interval.year', 'рік', 'year', 'rok'),
  ('subscription.period.label', 'Період оплати', 'Billing period', 'Okres rozliczeniowy'),
  ('subscription.period.month', 'Щомісяця', 'Monthly', 'Miesięcznie'),
  ('subscription.period.year', 'Щороку', 'Yearly', 'Rocznie'),
  ('subscription.plans.realtor.name', 'Ріелторський', 'Realtor', 'Dla pośredników'),
  ('billing.plans.realtor.name', 'Ріелторський', 'Realtor', 'Dla pośredników'),
  ('subscription.page_subtitle', 'Усі дані про райони безкоштовні. Підписка додає інструменти для роботи ріелтора.', 'All district data is free. The subscription adds work tools for realtors.', 'Wszystkie dane o dzielnicach są bezpłatne. Subskrypcja dodaje narzędzia do pracy pośrednika.'),
  ('subscription.seo.desc', 'Безкоштовний акаунт з усіма даними про райони та підписка з інструментами для ріелторів.', 'A free account with all district data and a subscription with tools for realtors.', 'Darmowe konto ze wszystkimi danymi o dzielnicach i subskrypcja z narzędziami dla pośredników.'),
  ('subscription.required', 'Потрібна ріелторська підписка', 'Realtor subscription required', 'Wymagana subskrypcja dla pośredników'),
  ('filters.locked_plan', 'Доступно в ріелторській підписці', 'Available with the realtor subscription', 'Dostępne w subskrypcji dla pośredników'),
  ('early_access.form_text', 'Пізніше з’явиться платна підписка для ріелторів. Залиште email, і ми повідомимо про запуск.', 'A paid subscription for realtors will come later. Leave your email and we will let you know about the launch.', 'Później pojawi się płatna subskrypcja dla pośredników. Zostaw e-mail, a damy znać o starcie.'),
  ('early_access.plan', 'Вас цікавить ріелторська підписка? (за бажанням)', 'Are you interested in the realtor subscription? (optional)', 'Interesuje Cię subskrypcja dla pośredników? (opcjonalnie)'),
  ('early_access.plans_may_change', 'Склад підписки може трохи змінитися до запуску. Поки її немає, усе це безкоштовно.', 'The subscription may change a little before the launch. Until then all of this is free.', 'Zawartość subskrypcji może się nieco zmienić przed startem. Do tego czasu wszystko jest bezpłatne.'),
  ('billing.cancel_confirm', 'Ви впевнені, що хочете скасувати підписку? Доступ до ріелторських інструментів збережеться до кінця оплаченого періоду.', 'Are you sure you want to cancel? The realtor tools will remain available until the end of the billing period.', 'Czy na pewno chcesz anulować subskrypcję? Dostęp do narzędzi dla pośredników pozostanie do końca opłaconego okresu.'),
  ('admin_fields.modal.account_field', 'Лише для тих, хто увійшов', 'Only for signed-in users', 'Tylko dla zalogowanych'),
  ('admin_fields.modal.realtor_field', 'Лише з ріелторською підпискою', 'Only with the realtor subscription', 'Tylko z subskrypcją dla pośredników'),
  ('admin_users.confirm.revoke_gift_desc', '{{email}} одразу втратить подаровану ріелторську підписку, яка діє до {{date}}. Оплачені підписки не зміняться.', '{{email}} will immediately lose the gifted realtor subscription, valid until {{date}}. Paid subscriptions stay as they are.', '{{email}} od razu straci podarowaną subskrypcję dla pośredników, ważną do {{date}}. Opłacone subskrypcje się nie zmienią.'),
  ('admin_users.gift_modal.desc', 'Ви видаєте ріелторську підписку для:', 'You are granting the realtor subscription to:', 'Nadajesz subskrypcję dla pośredników użytkownikowi:'),
  ('admin_users.gift_modal.extend_note', 'Подарунок уже діє до {{date}}. Нові дні додадуться до цього строку.', 'A gift is already active until {{date}}. The new days are added to it.', 'Prezent jest już aktywny do {{date}}. Nowe dni zostaną do niego dodane.')
on conflict(translation_key) do update set uk=excluded.uk,en=excluded.en,pl=excluded.pl;
