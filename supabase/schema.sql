-- ============================================================================
-- Young Adults Ministry — Supabase Postgres Schema
-- Run this once in your Supabase SQL Editor (Dashboard -> SQL Editor -> New Query)
-- after connecting Supabase via Vercel Storage.
-- Safe to re-run (uses CREATE TABLE IF NOT EXISTS).
-- ============================================================================

-- 1. Anonymous "The Shoe Box" Q&A Notes
create table if not exists public.shoebox_notes (
  id uuid primary key default gen_random_uuid(),
  target_type text not null check (target_type in ('study', 'event')),
  target_id text not null,
  body text not null check (char_length(body) between 2 and 500),
  status text not null default 'visible' check (status in ('visible', 'hidden', 'answered')),
  leader_reply text,
  created_at timestamptz not null default now()
);

create index if not exists idx_shoebox_target
  on public.shoebox_notes (target_type, target_id, created_at desc);

-- 2. Shared Session & Event Star Ratings (deduplicated per voter hash)
create table if not exists public.ratings (
  id uuid primary key default gen_random_uuid(),
  target_type text not null check (target_type in ('study', 'event')),
  target_id text not null,
  voter_hash text not null,
  stars smallint not null check (stars between 1 and 5),
  updated_at timestamptz not null default now(),
  unique (target_type, target_id, voter_hash)
);

create index if not exists idx_ratings_target
  on public.ratings (target_type, target_id);

-- 3. Service & Link Usage Analytics (Clicks, Shares, RSVPs, Copies, Albums, etc.)
create table if not exists public.analytics_events (
  id uuid primary key default gen_random_uuid(),
  event_name text not null,
  label text,
  target_id text,
  path text,
  created_at timestamptz not null default now()
);

create index if not exists idx_analytics_created_at
  on public.analytics_events (created_at desc);

create index if not exists idx_analytics_event_name
  on public.analytics_events (event_name);

-- 4. Prayer Request Wall (Public with "I Prayed" counter OR Private for Leaders)
create table if not exists public.prayer_requests (
  id uuid primary key default gen_random_uuid(),
  author_name text,
  request_text text not null check (char_length(request_text) between 3 and 800),
  is_public boolean not null default true,
  prayed_count integer not null default 0,
  status text not null default 'visible' check (status in ('visible', 'hidden')),
  created_at timestamptz not null default now()
);

create index if not exists idx_prayer_public_created
  on public.prayer_requests (is_public, status, created_at desc);

-- 5. Bible Study Topic Suggestions
create table if not exists public.topic_suggestions (
  id uuid primary key default gen_random_uuid(),
  topic text not null check (char_length(topic) between 2 and 160),
  details text,
  suggested_by text,
  status text not null default 'new' check (status in ('new', 'planned', 'archived')),
  created_at timestamptz not null default now()
);

create index if not exists idx_topics_created
  on public.topic_suggestions (created_at desc);

-- 6. Dinner Proof-of-Payment & Ticket Checklist (for Treasurer / Leaders)
create table if not exists public.payment_submissions (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(full_name) between 2 and 120),
  phone text not null check (char_length(phone) between 5 and 40),
  tickets_count smallint not null default 1 check (tickets_count between 1 and 20),
  payment_method text not null check (payment_method in ('bank', 'airtel_money', 'cash')),
  reference_code text not null check (char_length(reference_code) between 2 and 120),
  receipt_data_url text,
  notes text,
  status text not null default 'pending' check (status in ('pending', 'verified', 'flagged')),
  created_at timestamptz not null default now()
);

create index if not exists idx_payments_status_created
  on public.payment_submissions (status, created_at desc);

-- 7. No-Code Dynamic Content Published via /admin (Updates, Studies, Events)
create table if not exists public.dynamic_content (
  id uuid primary key default gen_random_uuid(),
  content_type text not null check (content_type in ('update', 'study', 'event')),
  slug text not null,
  payload jsonb not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_dynamic_content_type
  on public.dynamic_content (content_type, created_at desc);

-- 8. Page Visits, Device, City & Active Time-on-Tab Analytics
create table if not exists public.page_visits (
  id uuid primary key default gen_random_uuid(),
  session_id text not null,
  path text not null,
  duration_seconds integer not null default 0 check (duration_seconds between 0 and 7200),
  device_type text not null default 'Unknown',
  os text not null default 'Unknown OS',
  browser text not null default 'Browser',
  city text not null default 'Unknown',
  country text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_page_visits_created
  on public.page_visits (created_at desc);

create index if not exists idx_page_visits_path
  on public.page_visits (path, created_at desc);

-- Lock down direct anonymous client access (all reads/writes go through Next.js API routes using service_role)
alter table public.shoebox_notes enable row level security;
alter table public.ratings enable row level security;
alter table public.analytics_events enable row level security;
alter table public.prayer_requests enable row level security;
alter table public.topic_suggestions enable row level security;
alter table public.payment_submissions enable row level security;
alter table public.dynamic_content enable row level security;
alter table public.page_visits enable row level security;
