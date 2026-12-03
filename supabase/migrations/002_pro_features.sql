-- CodeQuest v4 pro features schema
-- Run this in the Supabase SQL editor AFTER 001_initial_schema.sql
-- (SQL Editor → New query → paste this whole file → Run).
-- Adds: profiles.username / profiles.profile_public, activity_days,
-- quiz_results, practice_solves, review_state, certificates.
-- All personal data stays owner-only under Row Level Security. The single
-- deliberate exception is the `certificates` table: a certificate is a
-- shareable verification page (like Credly), so anyone who has the
-- certificate's unguessable UUID link can read that one row. A certificate
-- row contains only a display name, a path id, and a date — nothing private.
-- Profiles are private by default: the extra "public profile" policies below
-- only expose a user's rows when they have explicitly set
-- profiles.profile_public = true in Settings.

-- ---------------------------------------------------------------------------
-- profiles: username + public-profile opt-in
-- ---------------------------------------------------------------------------
alter table public.profiles add column if not exists username text;
alter table public.profiles add column if not exists profile_public boolean not null default false;

create unique index if not exists profiles_username_lower_idx
  on public.profiles (lower(username)) where username is not null;

-- ---------------------------------------------------------------------------
-- activity_days: one row per user per day they did any learning activity.
-- Powers the streak counter (XP itself is computed from progress data).
-- ---------------------------------------------------------------------------
create table if not exists public.activity_days (
  user_id uuid not null references auth.users (id) on delete cascade,
  day date not null,
  primary key (user_id, day)
);

create index if not exists activity_days_user_idx on public.activity_days (user_id, day desc);

-- ---------------------------------------------------------------------------
-- quiz_results: one row per (user, path, lesson) for end-of-lesson quizzes
-- ---------------------------------------------------------------------------
create table if not exists public.quiz_results (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  path_id text not null,
  lesson_id text not null,
  best_score integer not null default 0,
  passed boolean not null default false,
  passed_at timestamptz,
  attempts integer not null default 0,
  updated_at timestamptz not null default now(),
  unique (user_id, path_id, lesson_id)
);

create index if not exists quiz_results_user_idx on public.quiz_results (user_id);

-- ---------------------------------------------------------------------------
-- practice_solves: one row per (user, practice problem) solved
-- ---------------------------------------------------------------------------
create table if not exists public.practice_solves (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  problem_id text not null,
  solved_at timestamptz not null default now(),
  unique (user_id, problem_id)
);

create index if not exists practice_solves_user_idx on public.practice_solves (user_id);

-- ---------------------------------------------------------------------------
-- review_state: spaced-repetition state per (user, flashcard)
-- ---------------------------------------------------------------------------
create table if not exists public.review_state (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  card_id text not null,
  ease real not null default 2.5,
  interval_days integer not null default 0,
  reps integer not null default 0,
  due_date date not null default current_date,
  updated_at timestamptz not null default now(),
  unique (user_id, card_id)
);

create index if not exists review_state_user_idx on public.review_state (user_id, due_date);

-- ---------------------------------------------------------------------------
-- certificates: one row per (user, path) completed. The id is an
-- unguessable UUID and doubles as the public verification link.
-- ---------------------------------------------------------------------------
create table if not exists public.certificates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  path_id text not null,
  display_name text not null,
  issued_at timestamptz not null default now(),
  unique (user_id, path_id)
);

create index if not exists certificates_user_idx on public.certificates (user_id);

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.activity_days enable row level security;
alter table public.quiz_results enable row level security;
alter table public.practice_solves enable row level security;
alter table public.review_state enable row level security;
alter table public.certificates enable row level security;

-- activity_days: own rows only
create policy "activity: select own" on public.activity_days
  for select using (auth.uid() = user_id);
create policy "activity: insert own" on public.activity_days
  for insert with check (auth.uid() = user_id);
create policy "activity: delete own" on public.activity_days
  for delete using (auth.uid() = user_id);

-- quiz_results: own rows only
create policy "quiz: select own" on public.quiz_results
  for select using (auth.uid() = user_id);
create policy "quiz: insert own" on public.quiz_results
  for insert with check (auth.uid() = user_id);
create policy "quiz: update own" on public.quiz_results
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "quiz: delete own" on public.quiz_results
  for delete using (auth.uid() = user_id);

-- practice_solves: own rows only
create policy "practice: select own" on public.practice_solves
  for select using (auth.uid() = user_id);
create policy "practice: insert own" on public.practice_solves
  for insert with check (auth.uid() = user_id);
create policy "practice: delete own" on public.practice_solves
  for delete using (auth.uid() = user_id);

-- review_state: own rows only
create policy "review: select own" on public.review_state
  for select using (auth.uid() = user_id);
create policy "review: insert own" on public.review_state
  for insert with check (auth.uid() = user_id);
create policy "review: update own" on public.review_state
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "review: delete own" on public.review_state
  for delete using (auth.uid() = user_id);

-- certificates: the owner manages their own rows; ANYONE may read a
-- certificate row (public verification by unguessable UUID link — the row
-- holds only display name, path, and issue date).
create policy "certificates: public read" on public.certificates
  for select using (true);
create policy "certificates: insert own" on public.certificates
  for insert with check (auth.uid() = user_id);
create policy "certificates: update own" on public.certificates
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "certificates: delete own" on public.certificates
  for delete using (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- Public profiles (opt-in): when a user sets profile_public = true, their
-- profile row and their learning summary rows become readable so the
-- /u/<username> page can render. Default is false = fully private.
-- ---------------------------------------------------------------------------
create policy "profiles: select public" on public.profiles
  for select using (profile_public = true);

create policy "progress: select public profile" on public.lesson_progress
  for select using (exists (
    select 1 from public.profiles p where p.id = user_id and p.profile_public = true
  ));

create policy "quiz: select public profile" on public.quiz_results
  for select using (exists (
    select 1 from public.profiles p where p.id = user_id and p.profile_public = true
  ));

create policy "practice: select public profile" on public.practice_solves
  for select using (exists (
    select 1 from public.profiles p where p.id = user_id and p.profile_public = true
  ));

create policy "activity: select public profile" on public.activity_days
  for select using (exists (
    select 1 from public.profiles p where p.id = user_id and p.profile_public = true
  ));

-- ---------------------------------------------------------------------------
-- project_choices: which of a path's 3 project tracks a learner picked.
-- Framing only — progress, XP and certificates are per-path and never
-- depend on this table, so changing projects can't disturb them.
-- Also: certificates gain an optional project_name (the track selected
-- when the certificate was issued; null for certificates issued before
-- a choice existed or without one).
-- (These additions also ship as migration 003 for anyone who already ran
-- the original 002 — run ONE of them, not both.)
-- ---------------------------------------------------------------------------
create table if not exists public.project_choices (
  user_id uuid not null references auth.users (id) on delete cascade,
  path_id text not null,
  project_id text not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, path_id)
);

create index if not exists project_choices_user_idx on public.project_choices (user_id);

alter table public.project_choices enable row level security;

create policy "project choices: select own" on public.project_choices
  for select using (auth.uid() = user_id);
create policy "project choices: insert own" on public.project_choices
  for insert with check (auth.uid() = user_id);
create policy "project choices: update own" on public.project_choices
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "project choices: delete own" on public.project_choices
  for delete using (auth.uid() = user_id);
create policy "project choices: select public profile" on public.project_choices
  for select using (exists (
    select 1 from public.profiles p where p.id = user_id and p.profile_public = true
  ));

alter table public.certificates add column if not exists project_name text;
