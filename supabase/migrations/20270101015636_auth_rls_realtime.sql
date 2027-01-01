-- BuySmart authenticated ownership, admin access control, and realtime updates.
-- Apply to the hosted project only after reviewing this file.

create table if not exists public.user_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'client' check (role in ('admin', 'staff', 'client')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.clients
  add column if not exists auth_user_id uuid references auth.users(id) on delete set null;

create index if not exists clients_auth_user_id_idx on public.clients(auth_user_id);

create or replace function public.is_staff_member()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = auth.uid() and role in ('admin', 'staff')
  );
$$;

revoke all on function public.is_staff_member() from public;
grant execute on function public.is_staff_member() to authenticated;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  next_code text;
begin
  insert into public.user_roles (user_id, role)
  values (new.id, 'client')
  on conflict (user_id) do nothing;

  next_code := 'BSP-CL-' || lpad((floor(random() * 9000) + 1000)::int::text, 4, '0');
  insert into public.clients (auth_user_id, name, email, phone, client_code)
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data ->> 'name', ''), split_part(new.email, '@', 1)),
    lower(new.email),
    coalesce(new.raw_user_meta_data ->> 'phone', ''),
    next_code
  )
  on conflict do nothing;

  return new;
end;
$$;

revoke all on function public.handle_new_user() from public;
grant execute on function public.handle_new_user() to postgres;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

alter table public.user_roles enable row level security;

drop policy if exists user_roles_self_read on public.user_roles;
create policy user_roles_self_read on public.user_roles
  for select to authenticated
  using (user_id = auth.uid() or public.is_staff_member());

drop policy if exists clients_authenticated_read on public.clients;
create policy clients_authenticated_read on public.clients
  for select to authenticated
  using (auth_user_id = auth.uid() or public.is_staff_member());

drop policy if exists clients_self_update on public.clients;
create policy clients_self_update on public.clients
  for update to authenticated
  using (auth_user_id = auth.uid() or public.is_staff_member())
  with check (auth_user_id = auth.uid() or public.is_staff_member());

drop policy if exists clients_staff_insert on public.clients;
create policy clients_staff_insert on public.clients
  for insert to authenticated
  with check (public.is_staff_member());

drop policy if exists clients_staff_delete on public.clients;
create policy clients_staff_delete on public.clients
  for delete to authenticated
  using (public.is_staff_member());

drop policy if exists invoices_authenticated_read on public.invoices;
create policy invoices_authenticated_read on public.invoices
  for select to authenticated
  using (public.is_staff_member() or exists (
    select 1 from public.clients c
    where c.id = invoices.client_id and c.auth_user_id = auth.uid()
  ));

drop policy if exists invoices_staff_write on public.invoices;
create policy invoices_staff_write on public.invoices
  for all to authenticated
  using (public.is_staff_member())
  with check (public.is_staff_member());

drop policy if exists invoice_items_authenticated_read on public.invoice_items;
create policy invoice_items_authenticated_read on public.invoice_items
  for select to authenticated
  using (public.is_staff_member() or exists (
    select 1 from public.invoices i
    join public.clients c on c.id = i.client_id
    where i.id = invoice_items.invoice_id and c.auth_user_id = auth.uid()
  ));

drop policy if exists invoice_items_staff_write on public.invoice_items;
create policy invoice_items_staff_write on public.invoice_items
  for all to authenticated
  using (public.is_staff_member())
  with check (public.is_staff_member());

drop policy if exists receipts_authenticated_read on public.receipts;
create policy receipts_authenticated_read on public.receipts
  for select to authenticated
  using (public.is_staff_member() or exists (
    select 1 from public.invoices i
    join public.clients c on c.id = i.client_id
    where i.id = receipts.invoice_id and c.auth_user_id = auth.uid()
  ));

drop policy if exists receipts_staff_write on public.receipts;
create policy receipts_staff_write on public.receipts
  for all to authenticated
  using (public.is_staff_member())
  with check (public.is_staff_member());

drop policy if exists shipments_authenticated_read on public.shipments;
create policy shipments_authenticated_read on public.shipments
  for select to authenticated
  using (public.is_staff_member() or exists (
    select 1 from public.clients c
    where c.id = shipments.client_id and c.auth_user_id = auth.uid()
  ));

drop policy if exists shipments_staff_write on public.shipments;
create policy shipments_staff_write on public.shipments
  for all to authenticated
  using (public.is_staff_member())
  with check (public.is_staff_member());

grant select on public.user_roles, public.clients, public.invoices, public.invoice_items, public.receipts, public.shipments to authenticated;
grant insert, update, delete on public.clients, public.invoices, public.invoice_items, public.receipts, public.shipments to authenticated;

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'clients'
  ) then alter publication supabase_realtime add table public.clients; end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'invoices'
  ) then alter publication supabase_realtime add table public.invoices; end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'invoice_items'
  ) then alter publication supabase_realtime add table public.invoice_items; end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'receipts'
  ) then alter publication supabase_realtime add table public.receipts; end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'shipments'
  ) then alter publication supabase_realtime add table public.shipments; end if;
end $$;
