-- StpLYF customer subscription state
-- Apply in a dedicated Supabase project as a privileged migration, never from
-- a public web request. This file creates NO paid subscriptions.
begin;

create table if not exists public.customer_subscriptions (
  user_id uuid primary key references auth.users(id) on delete cascade,
  plan text not null default 'free'
    check (plan in ('free', 'starter', 'professional', 'business')),
  status text not null default 'none'
    check (status in ('none', 'trialing', 'active', 'past_due', 'canceled')),
  trial_used_at timestamptz,
  trial_started_at timestamptz,
  trial_ends_at timestamptz,
  paid_through timestamptz,
  canceled_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint trial_date_consistency check (
    (trial_started_at is null and trial_ends_at is null)
    or (trial_started_at is not null and trial_ends_at = trial_started_at + interval '7 days')
  ),
  constraint trial_consistency check (
    trial_started_at is null or trial_used_at is not null
  )
);

alter table public.customer_subscriptions enable row level security;
revoke all on public.customer_subscriptions from anon, authenticated;
grant select on public.customer_subscriptions to authenticated;

drop policy if exists customer_subscriptions_select_self on public.customer_subscriptions;
create policy customer_subscriptions_select_self
on public.customer_subscriptions for select to authenticated
using (user_id = (select auth.uid()));

-- Keep the privileged implementation in a NON-exposed schema.
-- The exposed public RPC is only a SECURITY INVOKER wrapper.
create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

create or replace function private.start_professional_trial_internal()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_user_id uuid;
  inserted_count integer;
  new_trial_end timestamptz;
begin
  current_user_id := auth.uid();
  if current_user_id is null then
    raise exception 'Not authenticated' using errcode = '28000';
  end if;

  if not exists (
    select 1 from auth.users
    where id = current_user_id
      and email_confirmed_at is not null
  ) then
    raise exception 'A verified email is required' using errcode = '28000';
  end if;

  insert into public.customer_subscriptions
    (user_id, plan, status, trial_used_at, trial_started_at, trial_ends_at)
  values
    (current_user_id, 'professional', 'trialing',
     transaction_timestamp(), transaction_timestamp(),
     transaction_timestamp() + interval '7 days')
  on conflict (user_id) do nothing;

  get diagnostics inserted_count = row_count;
  if inserted_count <> 1 then
    raise exception 'The free trial has already been used or this account has a subscription'
      using errcode = '23505';
  end if;

  select trial_ends_at into new_trial_end
    from public.customer_subscriptions where user_id = current_user_id;

  return jsonb_build_object(
    'plan', 'professional',
    'status', 'trialing',
    'trialEndsAt', new_trial_end,
    'autoRenew', false
  );
end;
$$;

revoke all on function private.start_professional_trial_internal() from public, anon;
grant execute on function private.start_professional_trial_internal() to authenticated;

-- PostgREST only exposes the public schema, not private.
-- Authenticated callers invoke this narrowly scoped wrapper.
create or replace function public.start_professional_trial()
returns jsonb
language sql
security invoker
set search_path = ''
as $$
  select private.start_professional_trial_internal();
$$;

revoke all on function public.start_professional_trial() from public, anon;
grant execute on function public.start_professional_trial() to authenticated;

comment on function public.start_professional_trial()
is 'Invokes the private one-time verified Professional trial function; no payment or renewal.';

commit;
