-- StpLYF cloud workflow tasks: scoped to the authenticated account.
begin;

create table if not exists public.workflow_tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 160),
  done boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists workflow_tasks_owner_created_idx
  on public.workflow_tasks(user_id, created_at);

alter table public.workflow_tasks enable row level security;
revoke all on public.workflow_tasks from public, anon, authenticated;
grant select, insert, update, delete on public.workflow_tasks to authenticated;

drop policy if exists workflow_tasks_self_select on public.workflow_tasks;
create policy workflow_tasks_self_select on public.workflow_tasks
for select to authenticated using (user_id = (select auth.uid()));

drop policy if exists workflow_tasks_self_insert on public.workflow_tasks;
create policy workflow_tasks_self_insert on public.workflow_tasks
for insert to authenticated with check (user_id = (select auth.uid()));

drop policy if exists workflow_tasks_self_update on public.workflow_tasks;
create policy workflow_tasks_self_update on public.workflow_tasks
for update to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

drop policy if exists workflow_tasks_self_delete on public.workflow_tasks;
create policy workflow_tasks_self_delete on public.workflow_tasks
for delete to authenticated using (user_id = (select auth.uid()));

commit;
