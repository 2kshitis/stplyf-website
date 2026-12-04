-- Enforce cloud-workflow plan access within PostgreSQL RLS itself.
-- Direct calls to the Supabase Data API must not bypass the plan check.
begin;

drop policy if exists workflow_tasks_self_select on public.workflow_tasks;
drop policy if exists workflow_tasks_self_insert on public.workflow_tasks;
drop policy if exists workflow_tasks_self_update on public.workflow_tasks;
drop policy if exists workflow_tasks_self_delete on public.workflow_tasks;

-- Invoker privileges and customer_subscriptions' owner-only RLS apply.
-- Access is recomputed on every query from the server clock.
create or replace function private.has_cloud_entitlement()
returns boolean
language sql stable security invoker set search_path = ''
as $$
  select exists (
    select 1 from public.customer_subscriptions s
    where s.user_id = (select auth.uid())
      and (
        (s.status='trialing' and s.plan='professional'
          and s.trial_used_at is not null
          and s.trial_ends_at > transaction_timestamp())
        or
        (s.status='active' and s.plan in ('starter','professional','business')
          and s.paid_through > transaction_timestamp())
      )
  );
$$;
revoke all on function private.has_cloud_entitlement() from public,anon;
grant execute on function private.has_cloud_entitlement() to authenticated;

create policy workflow_tasks_self_select on public.workflow_tasks
for select to authenticated
using (user_id=(select auth.uid()) and (select private.has_cloud_entitlement()));

create policy workflow_tasks_self_insert on public.workflow_tasks
for insert to authenticated
with check (user_id=(select auth.uid()) and (select private.has_cloud_entitlement()));

create policy workflow_tasks_self_update on public.workflow_tasks
for update to authenticated
using (user_id=(select auth.uid()) and (select private.has_cloud_entitlement()))
with check (user_id=(select auth.uid()) and (select private.has_cloud_entitlement()));

create policy workflow_tasks_self_delete on public.workflow_tasks
for delete to authenticated
using (user_id=(select auth.uid()) and (select private.has_cloud_entitlement()));

commit;
