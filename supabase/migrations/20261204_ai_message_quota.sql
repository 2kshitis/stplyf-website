-- StpLYF AI request quota. Requires customer_subscriptions migration.
-- No provider keys or paid subscriptions are created by this migration.
begin;

create table if not exists public.ai_monthly_usage (
  user_id uuid not null references auth.users(id) on delete cascade,
  period_start date not null,
  used_count integer not null default 0 check (used_count >= 0),
  updated_at timestamptz not null default now(),
  primary key (user_id, period_start)
);

alter table public.ai_monthly_usage enable row level security;
revoke all on public.ai_monthly_usage from public, anon, authenticated;
grant select on public.ai_monthly_usage to authenticated;
drop policy if exists ai_monthly_usage_self_read on public.ai_monthly_usage;
create policy ai_monthly_usage_self_read
  on public.ai_monthly_usage for select to authenticated
  using (user_id = (select auth.uid()));

-- The privileged implementation is in a non-exposed schema, and authenticates
-- the caller from auth.uid(). Trial expiry and paid-through dates are checked
-- on every message request, not cached in browser-controlled state.
create or replace function private.consume_ai_message_internal()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller uuid := auth.uid();
  customer public.customer_subscriptions%rowtype;
  allowance integer := 0;
  count_used integer;
  current_period date := date_trunc('month', transaction_timestamp() at time zone 'UTC')::date;
begin
  if caller is null then
    raise exception 'Authentication required' using errcode = '28000';
  end if;

  if not exists (
    select 1 from auth.users where id = caller and email_confirmed_at is not null
  ) then
    raise exception 'Verified email required' using errcode = '28000';
  end if;

  select * into customer
  from public.customer_subscriptions where user_id = caller;

  if found and customer.status = 'trialing'
     and customer.plan = 'professional'
     and customer.trial_ends_at > transaction_timestamp()
     and customer.trial_used_at is not null then
    allowance := 2000;
  elsif found and customer.status = 'active'
     and customer.paid_through > transaction_timestamp() then
    allowance := case customer.plan
      when 'starter' then 500
      when 'professional' then 2000
      when 'business' then 5000
      else 0 end;
  end if;

  if allowance = 0 then
    return jsonb_build_object('allowed', false, 'reason', 'plan_required', 'remaining', 0);
  end if;

  insert into public.ai_monthly_usage (user_id, period_start, used_count, updated_at)
  values (caller, current_period, 1, transaction_timestamp())
  on conflict (user_id, period_start) do update
    set used_count = public.ai_monthly_usage.used_count + 1,
        updated_at = transaction_timestamp()
    where public.ai_monthly_usage.used_count < allowance
  returning used_count into count_used;

  if count_used is null then
    return jsonb_build_object('allowed', false, 'reason', 'monthly_limit', 'remaining', 0);
  end if;

  return jsonb_build_object(
    'allowed', true,
    'used', count_used,
    'limit', allowance,
    'remaining', greatest(allowance - count_used, 0),
    'periodStart', current_period
  );
end;
$$;

revoke all on function private.consume_ai_message_internal() from public, anon;
grant execute on function private.consume_ai_message_internal() to authenticated;

create or replace function public.consume_ai_message()
returns jsonb
language sql
security invoker
set search_path = ''
as $$
  select private.consume_ai_message_internal();
$$;

revoke all on function public.consume_ai_message() from public, anon;
grant execute on function public.consume_ai_message() to authenticated;

comment on function public.consume_ai_message()
is 'Atomically consumes one attempted AI request from an authenticated, active paid or trial monthly allowance. Does not refund failed upstream calls.';

commit;
