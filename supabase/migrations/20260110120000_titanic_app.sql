-- Titanic web API persistence (run in Supabase SQL Editor or via Supabase CLI).
-- Service role (server) bypasses RLS; tables stay private from anon/authenticated clients.

create extension if not exists "pgcrypto";

create table if not exists public.predictions (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  username text,
  model_id text not null,
  features jsonb not null,
  survived smallint not null check (survived in (0, 1)),
  probabilities jsonb,
  client_ip text
);

create index if not exists predictions_created_at_idx on public.predictions (created_at desc);

create table if not exists public.login_events (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  username text not null,
  success boolean not null,
  client_ip text
);

create index if not exists login_events_created_at_idx on public.login_events (created_at desc);

alter table public.predictions enable row level security;
alter table public.login_events enable row level security;
