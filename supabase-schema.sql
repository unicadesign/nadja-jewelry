-- ═══════════════════════════════════════════════
-- Nadja Porcelain Design — Database Schema
-- Run this in Supabase SQL Editor (Dashboard → SQL Editor → New query)
-- ═══════════════════════════════════════════════

-- 1. Profiles table (extends Supabase Auth users)
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  first_name text,
  last_name text,
  email text,
  phone text default '',
  address text default '',
  created_at timestamptz default now()
);

-- Auto-create profile when user signs up
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, first_name, last_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'first_name', ''),
    coalesce(new.raw_user_meta_data->>'last_name', '')
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 2. Products table
create table public.products (
  id text primary key,
  name text not null,
  price numeric not null,
  category text not null default 'ogrlice',
  collection text default 'Solstice Edit',
  stock integer default 10,
  status text default 'active',
  short_desc text default '',
  images jsonb default '{}',
  description jsonb default '{}',
  materials jsonb default '[]',
  specs jsonb default '[]',
  story jsonb default '{}',
  care jsonb default '{}',
  shipping jsonb default '[]',
  created_at timestamptz default now()
);

-- 3. Orders table
create table public.orders (
  id serial primary key,
  user_id uuid references auth.users on delete set null,
  items jsonb not null default '[]',
  shipping jsonb not null default '{}',
  total numeric not null default 0,
  status text not null default 'processing',
  created_at timestamptz default now()
);

-- 4. Row Level Security (RLS)

-- Profiles: users can read/update their own profile
alter table public.profiles enable row level security;

create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- Products: anyone can read, only authenticated users can insert/update/delete (admin)
alter table public.products enable row level security;

create policy "Anyone can view products"
  on public.products for select
  to anon, authenticated
  using (true);

create policy "Authenticated users can insert products"
  on public.products for insert
  to authenticated
  with check (true);

create policy "Authenticated users can update products"
  on public.products for update
  to authenticated
  using (true);

create policy "Authenticated users can delete products"
  on public.products for delete
  to authenticated
  using (true);

-- Orders: users can view own orders, authenticated can insert
alter table public.orders enable row level security;

create policy "Users can view own orders"
  on public.orders for select
  using (auth.uid() = user_id);

create policy "Anyone can create orders"
  on public.orders for insert
  to anon, authenticated
  with check (true);

create policy "Authenticated users can update orders"
  on public.orders for update
  to authenticated
  using (true);

-- Admin: allow authenticated users to read all orders (for admin panel)
create policy "Authenticated can view all orders"
  on public.orders for select
  to authenticated
  using (true);

-- 5. Storage bucket for product images
insert into storage.buckets (id, name, public)
values ('products', 'products', true);

-- Allow anyone to view product images
create policy "Public read access"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'products');

-- Allow authenticated users to upload
create policy "Authenticated upload"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'products');

-- Allow authenticated users to update/delete
create policy "Authenticated update"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'products');

create policy "Authenticated delete"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'products');
