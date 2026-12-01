-- Daily Ledger tables — accessible only via the server secret key (service role).
-- Anon/authenticated browser keys must not read or write these tables.

create extension if not exists "pgcrypto";

create table if not exists public.incomes (
  id uuid primary key default gen_random_uuid(),
  date date not null,
  amount numeric(14, 2) not null check (amount >= 0),
  kind text not null check (kind in ('cash', 'bank')),
  bank_name text not null default '',
  note text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.daily_expenses (
  id uuid primary key default gen_random_uuid(),
  date date not null,
  amount numeric(14, 2) not null check (amount >= 0),
  description text not null default '',
  location text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.monthly_expenses (
  id uuid primary key default gen_random_uuid(),
  month text not null,
  amount numeric(14, 2) not null check (amount >= 0),
  description text not null default '',
  location text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.ali_expenses (
  id uuid primary key default gen_random_uuid(),
  date date not null,
  amount numeric(14, 2) not null check (amount >= 0),
  description text not null default '',
  location text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists incomes_date_idx on public.incomes (date desc);
create index if not exists daily_expenses_date_idx on public.daily_expenses (date desc);
alter table public.monthly_expenses add column if not exists date date;

create index if not exists monthly_expenses_month_idx on public.monthly_expenses (month desc);
create index if not exists monthly_expenses_date_idx on public.monthly_expenses (date desc);
create index if not exists ali_expenses_date_idx on public.ali_expenses (date desc);

alter table public.incomes enable row level security;
alter table public.daily_expenses enable row level security;
alter table public.monthly_expenses enable row level security;
alter table public.ali_expenses enable row level security;

-- Remove any previously open policies
drop policy if exists "incomes_all" on public.incomes;
drop policy if exists "daily_expenses_all" on public.daily_expenses;
drop policy if exists "monthly_expenses_all" on public.monthly_expenses;
drop policy if exists "ali_expenses_all" on public.ali_expenses;

-- No policies for anon/authenticated => PostgREST with the publishable key cannot access rows.
-- The app server uses SUPABASE_SECRET_KEY (service role), which bypasses RLS.

revoke all on public.incomes from anon, authenticated;
revoke all on public.daily_expenses from anon, authenticated;
revoke all on public.monthly_expenses from anon, authenticated;
revoke all on public.ali_expenses from anon, authenticated;

-- Secret/service role used by the app server must retain full access.
grant all on table public.incomes to service_role;
grant all on table public.daily_expenses to service_role;
grant all on table public.monthly_expenses to service_role;
grant all on table public.ali_expenses to service_role;
