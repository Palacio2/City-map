-- An interrupted checkout no longer blocks an account forever, and a started
-- account deletion can be called off. Apply before deploying admin-users-manage.
create or replace function public.record_billing_account_cancellation(p_actor uuid,p_target uuid,p_result jsonb)
returns boolean language plpgsql security definer set search_path='' as $$
declare op public.billing_account_deletions; sub_id text;
begin
  -- Repeat current permission/hierarchy checks and lock the Auth row first.
  perform public.begin_billing_account_deletion(p_actor,p_target);
  select * into op from public.billing_account_deletions where user_id=p_target for update;
  if p_result->>'user_id' is distinct from p_target::text
    or p_result->'cancellation_confirmed' is distinct from 'true'::jsonb
    or jsonb_typeof(p_result->'subscription_ids') is distinct from 'array'
    or jsonb_typeof(p_result->'customer_ids') is distinct from 'array'
    or jsonb_typeof(p_result->'session_ids') is distinct from 'array'
    or jsonb_typeof(p_result->'outstanding_invoice_ids') is distinct from 'array' then
    raise exception 'Invalid cancellation confirmation';
  end if;
  -- An interrupted checkout may have no customer or session; whatever is known must be covered.
  if (op.checkout_snapshot->>'customer_id' is not null and not p_result->'customer_ids' ? (op.checkout_snapshot->>'customer_id'))
    or (op.checkout_snapshot->>'session_id' is not null and not p_result->'session_ids' ? (op.checkout_snapshot->>'session_id')) then
    raise exception 'Checkout not reconciled';
  end if;
  for sub_id in select jsonb_array_elements_text(p_result->'subscription_ids') loop
    if sub_id !~ '^sub_[A-Za-z0-9]+$' then raise exception 'Invalid subscription identifier'; end if;
    insert into public.deleted_billing_subscriptions as a(subscription_id,user_id,latest_record)
      values(sub_id,p_target,(select to_jsonb(s) from public.user_subscriptions s where payment_id='SUB_'||sub_id and user_id=p_target))
      on conflict(subscription_id) do update set latest_record=coalesce(excluded.latest_record,a.latest_record),updated_at=now()
      where a.user_id=excluded.user_id;
    if not found then raise exception 'Archived subscription owner mismatch'; end if;
  end loop;
  update public.billing_account_deletions set cancellation_result=p_result,cancellation_recorded_at=clock_timestamp()
    where user_id=p_target;
  insert into public.audit_logs(admin_id,action,target_table,record_id,new_data)
    values(p_actor,'billing_account_cancellation_confirmed','auth.users',p_target::text,p_result);
  return public.billing_deletion_ready(p_target);
end $$;
revoke all on function public.record_billing_account_cancellation(uuid,uuid,jsonb) from public,anon,authenticated;
grant execute on function public.record_billing_account_cancellation(uuid,uuid,jsonb) to service_role;

-- Subscriptions already cancelled at Stripe stay cancelled; the account can pay again.
create or replace function public.abandon_billing_account_deletion(p_actor uuid,p_target uuid)
returns boolean language plpgsql security definer set search_path='' as $$
declare was_started boolean;
begin
  if not exists(select 1 from public.billing_account_deletions where user_id=p_target) then return false; end if;
  -- Checks the actor's current permission and rank, and that the account still exists.
  perform public.begin_billing_account_deletion(p_actor,p_target);
  delete from public.billing_account_deletions where user_id=p_target;
  was_started := found;
  delete from public.admin_user_deletions where target_user_id=p_target and completed_at is null;
  insert into public.audit_logs(admin_id,action,target_table,record_id,new_data)
    values(p_actor,'delete_user_abandoned','auth.users',p_target::text,'{"checkout_frozen":false}');
  return was_started;
end $$;
revoke all on function public.abandon_billing_account_deletion(uuid,uuid) from public,anon,authenticated;
grant execute on function public.abandon_billing_account_deletion(uuid,uuid) to service_role;
