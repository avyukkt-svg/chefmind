-- ChefMind cloud storage schema.
-- Run this in the Supabase SQL editor (or `supabase db push`).
--
-- A single row per owner holds the user's whole ChefMind state as JSONB.
-- "owner" is either an authenticated user id or an anonymous device id.

create table if not exists public.chefmind_state (
  owner       text primary key,
  state       jsonb not null default '{}'::jsonb,
  updated_at  timestamptz not null default now()
);

alter table public.chefmind_state enable row level security;

-- Authenticated users can only touch their own row (owner = auth.uid()).
create policy "auth users manage own row"
  on public.chefmind_state
  for all
  to authenticated
  using (owner = auth.uid()::text)
  with check (owner = auth.uid()::text);

-- Anonymous (device-id) access for a frictionless first run.
-- NOTE: this lets anon clients read/write rows keyed by a random device id.
-- For production with sign-in, drop this policy and require auth instead.
create policy "anon manage by device id"
  on public.chefmind_state
  for all
  to anon
  using (true)
  with check (true);
