-- 1. Consent: the database records who agreed, when and to which edition of the terms.
alter table public.user_stats add column if not exists terms_version text;
create or replace function public.accept_terms(p_version text)
returns void language plpgsql security definer set search_path='' as $$
declare actor uuid := auth.uid();
begin
  if actor is null then raise exception 'Authentication required' using errcode='42501'; end if;
  if p_version is null or p_version !~ '^\d{4}-\d{2}-\d{2}$' then raise exception 'Invalid terms version' using errcode='22023'; end if;
  insert into public.user_stats as s (user_id, is_terms_accepted, terms_accepted_at, terms_version)
    values (actor, true, now(), p_version)
    on conflict (user_id) do update set is_terms_accepted=true, terms_accepted_at=now(), terms_version=excluded.terms_version
    -- Agreeing again to the same edition keeps the first date.
    where s.terms_version is distinct from excluded.terms_version or s.is_terms_accepted is not true;
end $$;
revoke all on function public.accept_terms(text) from public, anon, authenticated;
grant execute on function public.accept_terms(text) to authenticated;
revoke insert (user_id, is_terms_accepted, terms_accepted_at), update (user_id, is_terms_accepted, terms_accepted_at)
  on public.user_stats from authenticated;
alter table public.contacts_messages alter column consent_accepted set default false;

-- 2. Deleting an account also removes what is not tied to it by a foreign key.
create or replace function public.forget_account_data(p_target uuid)
returns void language plpgsql security definer set search_path='' as $$
declare address text;
begin
  select lower(email) into address from auth.users where id=p_target;
  delete from public.contacts_messages where user_id=p_target or lower(email)=address;
  delete from public.early_access_signups where lower(email)=address;
  delete from public.ai_system_logs where user_id=p_target or lower(user_email)=address;
  delete from public.contact_request_limits where user_id=p_target;
end $$;
revoke all on function public.forget_account_data(uuid) from public, anon, authenticated;
grant execute on function public.forget_account_data(uuid) to service_role;

-- The panel shows which accounts are being deleted, so that the deletion can be finished or called off.
grant select (user_id) on public.billing_account_deletions to service_role;

-- 3. Retention promised in the privacy policy: twelve months.
create or replace function public.purge_expired_data()
returns void language plpgsql security definer set search_path='' as $$
declare expired constant timestamptz := now() - interval '12 months';
begin
  -- A message with a picture leaves a job behind; the panel removes the file.
  insert into public.feedback_deletion_jobs(message_id, screenshot_url)
    select id, screenshot_url from public.contacts_messages where created_at < expired and nullif(screenshot_url,'') is not null
    on conflict (message_id) do nothing;
  delete from public.contacts_messages where created_at < expired;
  delete from public.early_access_signups where created_at < expired;
  delete from public.audit_logs where created_at < expired;
  delete from public.ai_system_logs where created_at < expired;
  delete from public.stripe_webhook_receipts where processed_at < expired;
end $$;
revoke all on function public.purge_expired_data() from public, anon, authenticated;
grant execute on function public.purge_expired_data() to service_role;

do $$ begin
  if exists (select 1 from pg_available_extensions where name='pg_cron') then
    create extension if not exists pg_cron;
    perform cron.schedule('city-map-retention', '17 3 * * *', 'select public.purge_expired_data()');
  end if;
end $$;
