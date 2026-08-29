-- Cosmic Watch - Supabase Database Schema
-- Run this in your Supabase SQL Editor (https://supabase.com/dashboard/project/_/sql)

-- 1. Create the watchlist table
create table if not exists public.watchlist (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  asteroid_id text not null,
  asteroid_name text not null,
  close_approach_date text not null,
  is_hazardous boolean default false,
  miss_distance_km numeric,
  miss_distance_lunar numeric,
  estimated_diameter_max_m numeric,
  velocity_kms numeric,
  created_at timestamptz default now() not null,

  -- Unique constraint: A user cannot add the same asteroid multiple times
  constraint unique_user_asteroid unique (user_id, asteroid_id)
);

-- 2. Enable Row Level Security (RLS)
alter table public.watchlist enable row level security;

-- 3. RLS Policies
-- Allow users to view their own watchlisted asteroids
create policy "Users can view own watchlist"
  on public.watchlist
  for select
  using (auth.uid() = user_id);

-- Allow users to insert asteroids into their own watchlist
create policy "Users can insert own watchlist items"
  on public.watchlist
  for insert
  with check (auth.uid() = user_id);

-- Allow users to delete their own watchlist items
create policy "Users can delete own watchlist items"
  on public.watchlist
  for delete
  using (auth.uid() = user_id);

-- 4. Create performance indexes
create index if not exists idx_watchlist_user_id on public.watchlist(user_id);
create index if not exists idx_watchlist_approach_date on public.watchlist(close_approach_date);
