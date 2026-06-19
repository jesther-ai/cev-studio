-- ──────────────────────────────────────────────────────────────────────────
-- cev.studio — submissions table
--
-- Apply this in the Supabase SQL Editor, or with the Supabase CLI:
--   supabase db push
-- ──────────────────────────────────────────────────────────────────────────

-- gen_random_uuid() ships with Postgres 13+, but ensure pgcrypto for safety.
create extension if not exists "pgcrypto";

create table if not exists public.submissions (
  id         uuid primary key default gen_random_uuid(),
  name       text not null check (char_length(name) between 1 and 200),
  email      text not null check (char_length(email) between 3 and 320),
  message    text not null check (char_length(message) between 1 and 5000),
  created_at timestamptz not null default now()
);

-- The admin view lists newest-first; index supports that ordering.
create index if not exists submissions_created_at_idx
  on public.submissions (created_at desc);

-- ── Row Level Security ─────────────────────────────────────────────────────
-- Anonymous visitors may INSERT a submission and nothing else. There is no
-- SELECT/UPDATE/DELETE policy for anon, so those are denied by default. The
-- admin route reads rows with the service-role key, which bypasses RLS.
alter table public.submissions enable row level security;

-- Tighten table grants: drop the broad defaults, then allow anon to insert
-- ONLY the three user-supplied columns (id/created_at fall back to defaults).
revoke all on public.submissions from anon, authenticated;
grant insert (name, email, message) on public.submissions to anon;

drop policy if exists "Anon can insert submissions" on public.submissions;
create policy "Anon can insert submissions"
  on public.submissions
  for insert
  to anon
  with check (true);
