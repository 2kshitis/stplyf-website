-- StpLYF database smoke tests (run as database owner in an isolated test session).
-- All synthetic users, trials, quota reservations and workflows are rolled back.
-- Not a substitute for browser email verification / identity-provider integration tests.
begin;
insert into auth.users(id,email,email_confirmed_at)
values
('11111111-2222-4333-8444-555555555551','stplyf-qa-one@example.invalid',transaction_timestamp()),
('11111111-2222-4333-8444-555555555552','stplyf-qa-two@example.invalid',transaction_timestamp());
set local role authenticated;
select set_config('request.jwt.claim.sub','11111111-2222-4333-8444-555555555551',true);

do $$
declare result jsonb; request_id uuid;
begin
  select public.start_professional_trial() into result;
  if result->>'status' <> 'trialing' or result->>'plan' <> 'professional' then
    raise exception 'Professional trial activation failed';
  end if;
  begin
    perform public.start_professional_trial();
    raise exception 'Second trial was allowed';
  exception when unique_violation then null;
  end;

  select public.consume_ai_message() into result;
  if (result->>'allowed')::boolean is distinct from true
    or (result->>'remaining')::integer <> 1999 then
    raise exception 'AI monthly quota did not decrement: %',result;
  end if;
  request_id := (result->>'reservationId')::uuid;
  select public.finish_ai_message(request_id,false) into result;
  if result->>'state' <> 'refunded' then raise exception 'AI refund failed'; end if;
  select public.finish_ai_message(request_id,false) into result;
  if (result->>'changed')::boolean is distinct from false then
    raise exception 'Double refund was accepted';
  end if;
  if (select used_count from public.ai_monthly_usage where user_id=auth.uid()) <> 0 then
    raise exception 'AI request was not refunded';
  end if;

  insert into public.workflow_tasks(user_id,title)
  values(auth.uid(),'Synthetic trial task');
  if (select count(*) from public.workflow_tasks) <> 1 then
    raise exception 'Subscriber could not access own workflow';
  end if;
end $$;

select set_config('request.jwt.claim.sub','11111111-2222-4333-8444-555555555552',true);
do $$
begin
  if (select count(*) from public.workflow_tasks) <> 0 then
    raise exception 'Cross-account private tasks leaked';
  end if;
  begin
    insert into public.workflow_tasks(user_id,title)
    values(auth.uid(),'Free tier bypass attempt');
    raise exception 'Free plan bypassed cloud entitlement';
  exception when insufficient_privilege then null;
  end;
end $$;

rollback;
-- Expected: all counts 0.
select
  (select count(*) from auth.users
    where email like 'stplyf-qa-%@example.invalid') as synthetic_users_remaining,
  (select count(*) from public.workflow_tasks) as workflow_rows_remaining,
  (select count(*) from public.ai_monthly_usage) as quota_rows_remaining;
