-- Harden the first Auth/RLS migration after running Supabase database advisors.

create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

create or replace function private.is_staff_member()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = (select auth.uid()) and role in ('admin', 'staff')
  );
$$;

revoke all on function private.is_staff_member() from public;
grant execute on function private.is_staff_member() to authenticated;

drop policy if exists user_roles_self_read on public.user_roles;
create policy user_roles_self_read on public.user_roles
  for select to authenticated
  using ((select auth.uid()) = user_id or (select private.is_staff_member()));

drop policy if exists clients_authenticated_read on public.clients;
create policy clients_authenticated_read on public.clients
  for select to authenticated
  using ((select auth.uid()) = auth_user_id or (select private.is_staff_member()));

drop policy if exists clients_self_update on public.clients;
create policy clients_self_update on public.clients
  for update to authenticated
  using ((select auth.uid()) = auth_user_id or (select private.is_staff_member()))
  with check ((select auth.uid()) = auth_user_id or (select private.is_staff_member()));

drop policy if exists clients_staff_insert on public.clients;
create policy clients_staff_insert on public.clients
  for insert to authenticated
  with check ((select private.is_staff_member()));

drop policy if exists clients_staff_delete on public.clients;
create policy clients_staff_delete on public.clients
  for delete to authenticated
  using ((select private.is_staff_member()));

drop policy if exists invoices_authenticated_read on public.invoices;
create policy invoices_authenticated_read on public.invoices
  for select to authenticated
  using ((select private.is_staff_member()) or exists (
    select 1 from public.clients c
    where c.id = invoices.client_id and c.auth_user_id = (select auth.uid())
  ));

drop policy if exists invoices_staff_write on public.invoices;
create policy invoices_staff_insert on public.invoices
  for insert to authenticated with check ((select private.is_staff_member()));
create policy invoices_staff_update on public.invoices
  for update to authenticated
  using ((select private.is_staff_member())) with check ((select private.is_staff_member()));
create policy invoices_staff_delete on public.invoices
  for delete to authenticated using ((select private.is_staff_member()));

drop policy if exists invoice_items_authenticated_read on public.invoice_items;
create policy invoice_items_authenticated_read on public.invoice_items
  for select to authenticated
  using ((select private.is_staff_member()) or exists (
    select 1 from public.invoices i
    join public.clients c on c.id = i.client_id
    where i.id = invoice_items.invoice_id and c.auth_user_id = (select auth.uid())
  ));

drop policy if exists invoice_items_staff_write on public.invoice_items;
create policy invoice_items_staff_insert on public.invoice_items
  for insert to authenticated with check ((select private.is_staff_member()));
create policy invoice_items_staff_update on public.invoice_items
  for update to authenticated
  using ((select private.is_staff_member())) with check ((select private.is_staff_member()));
create policy invoice_items_staff_delete on public.invoice_items
  for delete to authenticated using ((select private.is_staff_member()));

drop policy if exists receipts_authenticated_read on public.receipts;
create policy receipts_authenticated_read on public.receipts
  for select to authenticated
  using ((select private.is_staff_member()) or exists (
    select 1 from public.invoices i
    join public.clients c on c.id = i.client_id
    where i.id = receipts.invoice_id and c.auth_user_id = (select auth.uid())
  ));

drop policy if exists receipts_staff_write on public.receipts;
create policy receipts_staff_insert on public.receipts
  for insert to authenticated with check ((select private.is_staff_member()));
create policy receipts_staff_update on public.receipts
  for update to authenticated
  using ((select private.is_staff_member())) with check ((select private.is_staff_member()));
create policy receipts_staff_delete on public.receipts
  for delete to authenticated using ((select private.is_staff_member()));

drop policy if exists shipments_authenticated_read on public.shipments;
create policy shipments_authenticated_read on public.shipments
  for select to authenticated
  using ((select private.is_staff_member()) or exists (
    select 1 from public.clients c
    where c.id = shipments.client_id and c.auth_user_id = (select auth.uid())
  ));

drop policy if exists shipments_staff_write on public.shipments;
create policy shipments_staff_insert on public.shipments
  for insert to authenticated with check ((select private.is_staff_member()));
create policy shipments_staff_update on public.shipments
  for update to authenticated
  using ((select private.is_staff_member())) with check ((select private.is_staff_member()));
create policy shipments_staff_delete on public.shipments
  for delete to authenticated using ((select private.is_staff_member()));

drop function if exists public.is_staff_member();
