-- BuySmart shared data foundation.
-- Run this in Supabase SQL Editor. Never put the database password in the app.

create extension if not exists pgcrypto;

create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text,
  phone text,
  whatsapp text,
  address text,
  city text,
  state text,
  client_code text unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.invoices (
  id uuid primary key default gen_random_uuid(),
  client_id uuid references public.clients(id) on delete set null,
  invoice_number text not null unique,
  status text not null default 'Unpaid' check (status in ('Draft','Sent','Paid','Partial','Unpaid','Overdue')),
  currency text not null default 'NGN',
  subtotal numeric(14,2) not null default 0,
  discount numeric(14,2) not null default 0,
  total numeric(14,2) not null default 0,
  amount_paid numeric(14,2) not null default 0,
  due_date date,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.invoice_items (
  id uuid primary key default gen_random_uuid(),
  invoice_id uuid not null references public.invoices(id) on delete cascade,
  category text not null default 'goods',
  description text not null,
  quantity numeric(14,3) not null default 1,
  rate numeric(14,2) not null default 0,
  amount numeric(14,2) not null default 0
);

create table if not exists public.receipts (
  id uuid primary key default gen_random_uuid(),
  invoice_id uuid references public.invoices(id) on delete set null,
  receipt_number text not null unique,
  amount_paid numeric(14,2) not null default 0,
  payment_method text not null default 'Bank Transfer',
  reference_number text,
  payment_for text,
  payment_date date not null default current_date,
  status text not null default 'Confirmed' check (status in ('Confirmed','Pending')),
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.shipments (
  id uuid primary key default gen_random_uuid(),
  client_id uuid references public.clients(id) on delete set null,
  tracking_number text not null unique,
  status text not null default 'Order approved',
  current_location text,
  progress_percent integer not null default 0 check (progress_percent between 0 and 100),
  estimated_arrival text,
  staff_notes text,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index if not exists invoices_client_id_idx on public.invoices(client_id);
create index if not exists invoice_items_invoice_id_idx on public.invoice_items(invoice_id);
create index if not exists receipts_invoice_id_idx on public.receipts(invoice_id);
create index if not exists shipments_client_id_idx on public.shipments(client_id);

alter table public.clients enable row level security;
alter table public.invoices enable row level security;
alter table public.invoice_items enable row level security;
alter table public.receipts enable row level security;
alter table public.shipments enable row level security;

-- Start locked. Add authenticated admin/client policies only after Auth is configured.
