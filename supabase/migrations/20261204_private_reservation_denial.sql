-- Explicitly deny all RLS-mediated access to the private reservations table.
-- Only its reviewed private SECURITY DEFINER functions may modify reservations.
begin;
drop policy if exists ai_reservations_deny_user_access on private.ai_request_reservations;
create policy ai_reservations_deny_user_access on private.ai_request_reservations
  for all to authenticated using (false) with check (false);
commit;
