-- Let verified customers end the free Professional trial immediately.
-- Their one-time trial history remains and cannot be reused.
begin;
create or replace function private.cancel_professional_trial_internal()
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare
  caller uuid := auth.uid();
  affected integer;
begin
  if caller is null then raise exception 'Authentication required' using errcode='28000'; end if;
  update public.customer_subscriptions
  set status='canceled',canceled_at=transaction_timestamp(),updated_at=transaction_timestamp()
  where user_id=caller and status='trialing'
  returning 1 into affected;
  if affected is null then
    return jsonb_build_object('canceled',false,'reason','no_active_trial');
  end if;
  return jsonb_build_object('canceled',true,'plan','free','autoRenew',false);
end;
$$;
revoke all on function private.cancel_professional_trial_internal() from public,anon;
grant execute on function private.cancel_professional_trial_internal() to authenticated;

create or replace function public.cancel_professional_trial()
returns jsonb language sql security invoker set search_path = ''
as $$
  select private.cancel_professional_trial_internal();
$$;
revoke all on function public.cancel_professional_trial() from public,anon;
grant execute on function public.cancel_professional_trial() to authenticated;
commit;
