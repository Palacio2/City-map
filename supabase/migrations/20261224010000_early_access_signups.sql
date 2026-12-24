-- Emails of people interested in the paid plans, collected while the site is free.
-- Apply before deploying join-early-access and admin-users-manage.
create table if not exists public.early_access_signups (
  id uuid primary key default gen_random_uuid(),
  email text not null check (char_length(email) between 3 and 254 and email = lower(btrim(email))),
  user_id uuid references auth.users(id) on delete cascade,
  plan text check (plan in ('weekly','premium','realtor')),
  note text check (char_length(note) <= 1000),
  language text not null default 'uk' check (language in ('uk','en','pl')),
  consent_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create unique index if not exists early_access_signups_email_key on public.early_access_signups(email);
create index if not exists early_access_signups_user_id_idx on public.early_access_signups(user_id);
create index if not exists early_access_signups_created_at_idx on public.early_access_signups(created_at desc, id);
alter table public.early_access_signups enable row level security;
revoke all on public.early_access_signups from public, anon, authenticated;
grant select, insert, update, delete on public.early_access_signups to service_role;

create or replace function public.join_early_access(p_email text, p_user uuid, p_plan text, p_note text, p_language text)
returns boolean language plpgsql security definer set search_path='' as $$
declare address text := lower(btrim(p_email));
begin
  perform pg_advisory_xact_lock(hashtextextended('city-map:early-access',0));
  if p_user is null then
    -- A visitor without an account can only add an address, never change or link an existing entry.
    if exists(select 1 from public.early_access_signups where email=address) then return true; end if;
    if (select count(*) from public.early_access_signups where user_id is null and created_at>now()-interval '1 hour')>=200
    then return false; end if;
    insert into public.early_access_signups(email,plan,note,language) values(address,p_plan,p_note,p_language);
    return true;
  end if;
  -- One entry per account: a repeated answer replaces the previous one.
  update public.early_access_signups set plan=p_plan, note=p_note, language=p_language where user_id=p_user and email=address;
  if found then return true; end if;
  -- The owner of a confirmed address takes over the entry left before registration.
  if exists(select 1 from auth.users where id=p_user and lower(email)=address and email_confirmed_at is not null) then
    delete from public.early_access_signups where email=address and user_id is null;
  end if;
  if exists(select 1 from public.early_access_signups where email=address) then return true; end if;
  delete from public.early_access_signups where user_id=p_user;
  insert into public.early_access_signups(email,user_id,plan,note,language) values(address,p_user,p_plan,p_note,p_language);
  return true;
end $$;
revoke all on function public.join_early_access(text,uuid,text,text,text) from public, anon, authenticated;
grant execute on function public.join_early_access(text,uuid,text,text,text) to service_role;

-- Removing an entry from the admin panel is recorded like every other admin change, without copying the address.
drop trigger if exists release_admin_audit on public.early_access_signups;
create trigger release_admin_audit after insert or update or delete on public.early_access_signups
  for each row execute function public.audit_admin_row_mutation();

-- With free access every account may use the AI chat, so one day of the whole site has a ceiling too.
create or replace function public.claim_ai_request(p_user_id uuid, p_hourly_limit integer, p_daily_limit integer)
returns boolean language plpgsql security invoker set search_path = '' as $$
declare
  site_daily_limit constant integer := 1000;
  hour_start timestamptz := date_trunc('hour', now() at time zone 'UTC') at time zone 'UTC';
  day_start timestamptz := date_trunc('day', now() at time zone 'UTC') at time zone 'UTC';
begin
  if p_user_id is null or p_hourly_limit is null or p_daily_limit is null
    or p_hourly_limit < 1 or p_daily_limit < p_hourly_limit or p_daily_limit > 10000
  then raise exception 'Invalid quota parameters'; end if;
  -- One lock for the site: the ceiling is a sum over all accounts.
  perform pg_advisory_xact_lock(hashtextextended('city-map:ai', 0));
  delete from public.ai_request_usage where user_id = p_user_id and window_start < day_start - interval '2 days';
  if exists (select 1 from public.ai_request_usage where user_id = p_user_id and
    ((window_seconds=3600 and window_start=hour_start and request_count >= p_hourly_limit)
     or (window_seconds=86400 and window_start=day_start and request_count >= p_daily_limit)))
    or (select coalesce(sum(request_count),0) from public.ai_request_usage
        where window_seconds=86400 and window_start=day_start) >= site_daily_limit
  then return false; end if;
  insert into public.ai_request_usage(user_id,window_start,window_seconds,request_count)
  values (p_user_id,hour_start,3600,1),(p_user_id,day_start,86400,1)
  on conflict(user_id,window_seconds,window_start) do update
    set request_count = public.ai_request_usage.request_count + 1;
  return true;
end;
$$;
revoke all on function public.claim_ai_request(uuid,integer,integer) from public, anon, authenticated;
grant execute on function public.claim_ai_request(uuid,integer,integer) to service_role;
