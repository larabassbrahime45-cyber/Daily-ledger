-- Daily Ledger shared tables (owner + worker on any device)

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
create index if not exists monthly_expenses_month_idx on public.monthly_expenses (month desc);
create index if not exists ali_expenses_date_idx on public.ali_expenses (date desc);

alter table public.incomes enable row level security;
alter table public.daily_expenses enable row level security;
alter table public.monthly_expenses enable row level security;
alter table public.ali_expenses enable row level security;

-- Shared shop ledger: any device with the publishable key can read/write.
-- Tighten later when real auth is added.
drop policy if exists "incomes_all" on public.incomes;
create policy "incomes_all" on public.incomes for all using (true) with check (true);

drop policy if exists "daily_expenses_all" on public.daily_expenses;
create policy "daily_expenses_all" on public.daily_expenses for all using (true) with check (true);

drop policy if exists "monthly_expenses_all" on public.monthly_expenses;
create policy "monthly_expenses_all" on public.monthly_expenses for all using (true) with check (true);

drop policy if exists "ali_expenses_all" on public.ali_expenses;
create policy "ali_expenses_all" on public.ali_expenses for all using (true) with check (true);

grant select, insert, update, delete on public.incomes to anon, authenticated;
grant select, insert, update, delete on public.daily_expenses to anon, authenticated;
grant select, insert, update, delete on public.monthly_expenses to anon, authenticated;
grant select, insert, update, delete on public.ali_expenses to anon, authenticated;

-- Realtime
do $$
begin
  begin
    alter publication supabase_realtime add table public.incomes;
  exception when duplicate_object then null;
  end;
  begin
    alter publication supabase_realtime add table public.daily_expenses;
  exception when duplicate_object then null;
  end;
  begin
    alter publication supabase_realtime add table public.monthly_expenses;
  exception when duplicate_object then null;
  end;
  begin
    alter publication supabase_realtime add table public.ali_expenses;
  exception when duplicate_object then null;
  end;
end $$;
