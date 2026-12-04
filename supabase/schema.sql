-- Run this SQL once in Supabase Dashboard → SQL Editor → New Query → Run

-- 1. Table & VIP room reservations
create table if not exists public.reservations (
  id bigint generated always as identity primary key,
  name text not null,
  phone text not null,
  date text not null,
  time text not null,
  guests integer not null,
  room_name text,
  notes text,
  created_at timestamptz default now()
);

-- 2. Kassa orders (Buyurtmalar va kunlik tushum)
create table if not exists public.orders (
  id bigint generated always as identity primary key,
  order_number text not null,
  customer_name text not null,
  payment_method text not null,
  total integer not null,
  order_time text,
  created_at timestamptz default now()
);

-- 3. Custom dishes added from Admin Panel
create table if not exists public.custom_dishes (
  id bigint generated always as identity primary key,
  name text not null,
  category text not null,
  description text,
  price integer not null,
  image text,
  created_at timestamptz default now()
);

-- 4. Staff & Daily Payroll
create table if not exists public.staff (
  id bigint generated always as identity primary key,
  name text not null,
  role text not null,
  daily_salary integer not null,
  paid_today boolean default false,
  paid_date text,
  created_at timestamptz default now()
);

-- 5. Registered Guests (Login / Register accounts)
create table if not exists public.app_users (
  id bigint generated always as identity primary key,
  name text not null,
  phone text not null,
  email text,
  password_hash text not null,
  created_at timestamptz default now()
);

-- Enable Row Level Security with public demo policies for the Publishable key
alter table public.reservations enable row level security;
alter table public.orders enable row level security;
alter table public.custom_dishes enable row level security;
alter table public.staff enable row level security;
alter table public.app_users enable row level security;

drop policy if exists "Allow public all reservations" on public.reservations;
create policy "Allow public all reservations" on public.reservations for all using (true) with check (true);

drop policy if exists "Allow public all orders" on public.orders;
create policy "Allow public all orders" on public.orders for all using (true) with check (true);

drop policy if exists "Allow public all custom_dishes" on public.custom_dishes;
create policy "Allow public all custom_dishes" on public.custom_dishes for all using (true) with check (true);

drop policy if exists "Allow public all staff" on public.staff;
create policy "Allow public all staff" on public.staff for all using (true) with check (true);

drop policy if exists "Allow public all app_users" on public.app_users;
create policy "Allow public all app_users" on public.app_users for all using (true) with check (true);
