-- 1. A new function starts closed. PUBLIC receives EXECUTE from a global default, which "in schema public" cannot take away.
alter default privileges revoke execute on functions from public;
-- The admin login page no longer shows the number of accounts to visitors.
drop function if exists public.get_total_users();

-- 2. The audit log keeps its author after the account is deleted, and the server key can only add records.
alter table public.audit_logs add column if not exists actor_id uuid;
comment on column public.audit_logs.actor_id is 'Who acted. Has no foreign key on purpose: admin_id becomes null together with the account.';
update public.audit_logs set actor_id = admin_id where actor_id is null and admin_id is not null;
create or replace function public.keep_audit_actor()
returns trigger language plpgsql set search_path='' as $$
begin
  new.actor_id := new.admin_id;
  return new;
end $$;
revoke all on function public.keep_audit_actor() from public, anon, authenticated;
drop trigger if exists keep_audit_actor on public.audit_logs;
create trigger keep_audit_actor before insert on public.audit_logs for each row execute function public.keep_audit_actor();
-- purge_expired_data() runs with the owner's rights and stays the only way to remove old records.
revoke update, delete, truncate on public.audit_logs from service_role;
create index if not exists audit_logs_created_id_idx on public.audit_logs(created_at desc, id desc);
drop index if exists public.audit_logs_created_at_idx;

-- 3. Changes of access rights are recorded with their old and new values; other tables keep only the field names.
create or replace function public.audit_admin_row_mutation() returns trigger
language plpgsql security definer set search_path='' as $$
declare
  headers jsonb := coalesce(nullif(current_setting('request.headers',true),'')::jsonb,'{}');
  claims jsonb := coalesce(nullif(current_setting('request.jwt.claims',true),'')::jsonb,'{}');
  access_fields constant text[] := array['role','allowed_tabs','assigned_cities'];
  actor uuid; old_row jsonb; new_row jsonb; row_id text; changed_keys jsonb; old_access jsonb; new_access jsonb;
begin
  if claims->>'role' is distinct from 'service_role' or headers->>'x-citymaps-admin-actor' is null
    -- set_admin_role() writes its own record of the same change.
    or current_setting('city_map.audited',true) = 'on' then
    if tg_op='DELETE' then return old; else return new; end if;
  end if;
  actor := (headers->>'x-citymaps-admin-actor')::uuid;
  if not exists(select 1 from public.admin_profiles where user_id=actor and role in ('admin','super_admin')) then
    raise exception 'Active admin required for audit' using errcode='42501';
  end if;
  if tg_op <> 'INSERT' then old_row := to_jsonb(old); end if;
  if tg_op <> 'DELETE' then new_row := to_jsonb(new); end if;
  if tg_op='UPDATE' and old_row=new_row then return new; end if;
  row_id := coalesce(new_row->>'id',old_row->>'id',new_row->>'user_id',old_row->>'user_id',new_row->>'translation_key',old_row->>'translation_key');
  if row_id is null then raise exception 'Audit record identifier missing'; end if;
  select coalesce(jsonb_agg(key order by key),'[]') into changed_keys
    from jsonb_object_keys(coalesce(new_row,'{}') || coalesce(old_row,'{}')) key
    where (old_row->key) is distinct from (new_row->key);
  if tg_table_name='admin_profiles' then
    select jsonb_object_agg(field, old_row->field), jsonb_object_agg(field, new_row->field) into old_access, new_access
      from unnest(access_fields) field where changed_keys ? field;
  end if;
  insert into public.audit_logs(admin_id,action,target_table,record_id,old_data,new_data)
    values(actor,'admin_'||lower(tg_op),tg_table_name,row_id,old_access,
      jsonb_build_object('source','server_row_trigger','changed_fields',changed_keys) || coalesce(new_access,'{}'));
  if tg_op='DELETE' then return old; else return new; end if;
end $$;

-- 4. Role changes run one after another, so two super admins cannot demote each other at the same moment.
create or replace function public.set_admin_role(p_actor uuid,p_target uuid,p_role text) returns void
language plpgsql security definer set search_path='' as $$
declare previous text;
begin
  if p_actor=p_target or p_role not in ('user','admin','super_admin') or p_role is null then raise exception 'Invalid role change'; end if;
  perform pg_advisory_xact_lock(hashtextextended('city-map:admin-roles',0));
  if not exists(select 1 from public.admin_profiles where user_id=p_actor and role='super_admin') then raise exception 'Super admin required'; end if;
  perform 1 from auth.users where id=p_target for update;
  if not found then raise exception 'User not found'; end if;
  select role into previous from public.admin_profiles where user_id=p_target;
  perform set_config('city_map.audited','on',true);
  insert into public.admin_profiles(user_id,role,allowed_tabs) values(p_target,p_role,array['dashboard'])
    on conflict(user_id) do update set role=excluded.role;
  perform set_config('city_map.audited','',true);
  update auth.users set raw_app_meta_data=coalesce(raw_app_meta_data,'{}')||jsonb_build_object('role',p_role),updated_at=now() where id=p_target;
  insert into public.audit_logs(admin_id,action,target_table,record_id,old_data,new_data)
    values(p_actor,'update_role','admin_profiles',p_target::text,jsonb_build_object('role',coalesce(previous,'user')),jsonb_build_object('role',p_role));
end $$;
revoke all on function public.set_admin_role(uuid,uuid,text) from public,anon,authenticated;
grant execute on function public.set_admin_role(uuid,uuid,text) to service_role;
