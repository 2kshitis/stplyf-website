-- Atomic AI request reservations and one-time refunds for provider failures.
-- The original quota is monthly; this migration is an additive upgrade.
begin;
create table if not exists private.ai_request_reservations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  period_start date not null,
  state text not null default 'reserved'
    check (state in ('reserved','completed','refunded')),
  created_at timestamptz not null default transaction_timestamp(),
  updated_at timestamptz not null default transaction_timestamp()
);
create index if not exists ai_reservations_owner_idx
  on private.ai_request_reservations(user_id, created_at);
revoke all on private.ai_request_reservations from public, anon, authenticated;
alter table private.ai_request_reservations enable row level security;

create or replace function private.consume_ai_message_internal()
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare
  caller uuid := auth.uid();
  customer public.customer_subscriptions%rowtype;
  allowance integer := 0;
  count_used integer;
  req uuid;
  period date := date_trunc('month', transaction_timestamp() at time zone 'UTC')::date;
begin
  if caller is null then
    raise exception 'Authentication required' using errcode = '28000';
  end if;
  if not exists (select 1 from auth.users where id=caller and email_confirmed_at is not null) then
    raise exception 'Verified email required' using errcode = '28000';
  end if;

  select * into customer from public.customer_subscriptions where user_id=caller;
  if found and customer.status='trialing' and customer.plan='professional'
     and customer.trial_used_at is not null and customer.trial_ends_at > transaction_timestamp() then
    allowance := 2000;
  elsif found and customer.status='active' and customer.paid_through > transaction_timestamp() then
    allowance := case customer.plan
      when 'starter' then 500 when 'professional' then 2000
      when 'business' then 5000 else 0 end;
  end if;

  if allowance=0 then return jsonb_build_object('allowed',false,'reason','plan_required','remaining',0); end if;

  insert into public.ai_monthly_usage(user_id,period_start,used_count,updated_at)
  values(caller,period,1,transaction_timestamp())
  on conflict(user_id,period_start) do update
    set used_count=public.ai_monthly_usage.used_count+1,updated_at=transaction_timestamp()
    where public.ai_monthly_usage.used_count < allowance
  returning used_count into count_used;

  if count_used is null then return jsonb_build_object('allowed',false,'reason','monthly_limit','remaining',0); end if;

  insert into private.ai_request_reservations(user_id,period_start) values(caller,period)
    returning id into req;

  return jsonb_build_object('allowed',true,'used',count_used,
    'limit',allowance,'remaining',greatest(allowance-count_used,0),
    'periodStart',period,'reservationId',req);
end;
$$;

create or replace function private.finish_ai_message_internal(request_id uuid, succeeded boolean)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare
  caller uuid := auth.uid();
  request_row private.ai_request_reservations%rowtype;
begin
  if caller is null then raise exception 'Authentication required' using errcode='28000'; end if;
  if request_id is null or succeeded is null then raise exception 'Invalid completion request'; end if;

  select * into request_row from private.ai_request_reservations
    where id=request_id and user_id=caller for update;
  if not found then return jsonb_build_object('changed',false); end if;
  if request_row.state <> 'reserved' then return jsonb_build_object('changed',false); end if;

  if succeeded then
    update private.ai_request_reservations set state='completed',
      updated_at=transaction_timestamp() where id=request_id;
    return jsonb_build_object('changed',true,'state','completed');
  end if;

  update private.ai_request_reservations set state='refunded',
    updated_at=transaction_timestamp() where id=request_id;
  update public.ai_monthly_usage set used_count=used_count-1,
    updated_at=transaction_timestamp()
    where user_id=caller and period_start=request_row.period_start and used_count>0;
  return jsonb_build_object('changed',true,'state','refunded');
end;
$$;

revoke all on function private.consume_ai_message_internal() from public,anon;
grant execute on function private.consume_ai_message_internal() to authenticated;
revoke all on function private.finish_ai_message_internal(uuid,boolean) from public,anon;
grant execute on function private.finish_ai_message_internal(uuid,boolean) to authenticated;

create or replace function public.finish_ai_message(request_id uuid,succeeded boolean)
returns jsonb language sql security invoker set search_path = ''
as $$
  select private.finish_ai_message_internal(request_id,succeeded);
$$;
revoke all on function public.finish_ai_message(uuid,boolean) from public,anon;
grant execute on function public.finish_ai_message(uuid,boolean) to authenticated;
comment on function public.finish_ai_message(uuid,boolean)
is 'One-time AI request completion or provider-failure refund; checks authenticated reservation ownership.';
commit;
