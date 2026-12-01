-- CodeQuest initial schema
-- Run this in the Supabase SQL editor (or via `supabase db push`) after creating your project.
-- Tables: profiles, lesson_progress, submissions, lab_snippets, teacher_reviews
-- All user data is protected by Row Level Security: a signed-in user can only
-- read and write their own rows.

-- ---------------------------------------------------------------------------
-- profiles: one row per auth user
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- lesson_progress: one row per (user, path, lesson)
-- ---------------------------------------------------------------------------
create table if not exists public.lesson_progress (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  path_id text not null,
  lesson_id text not null,
  completed boolean not null default false,
  completed_at timestamptz,
  best_score integer,
  attempts integer not null default 0,
  updated_at timestamptz not null default now(),
  unique (user_id, path_id, lesson_id)
);

create index if not exists lesson_progress_user_idx on public.lesson_progress (user_id);

-- ---------------------------------------------------------------------------
-- submissions: every checked exercise attempt (history + teacher review queue)
-- ---------------------------------------------------------------------------
create table if not exists public.submissions (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  path_id text not null,
  lesson_id text,
  problem_id text,
  language text not null,
  code text not null,
  tests_passed integer not null default 0,
  tests_total integer not null default 0,
  passed boolean not null default false,
  review_mode text not null default 'tests' check (review_mode in ('tests', 'ai', 'teacher')),
  created_at timestamptz not null default now()
);

create index if not exists submissions_user_idx on public.submissions (user_id, created_at desc);

-- ---------------------------------------------------------------------------
-- lab_snippets: free-form code saved from the Code Lab, per language
-- ---------------------------------------------------------------------------
create table if not exists public.lab_snippets (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  language text not null,
  code text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists lab_snippets_user_idx on public.lab_snippets (user_id, updated_at desc);

-- ---------------------------------------------------------------------------
-- teacher_reviews: queue for human/AI-teacher review of a submission
-- (populated when the app is configured with a review backend; see DEPLOY.md)
-- ---------------------------------------------------------------------------
create table if not exists public.teacher_reviews (
  id bigint generated always as identity primary key,
  submission_id bigint not null references public.submissions (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'reviewed')),
  feedback text,
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.submissions enable row level security;
alter table public.lab_snippets enable row level security;
alter table public.teacher_reviews enable row level security;

-- profiles: own row only
create policy "profiles: select own" on public.profiles
  for select using (auth.uid() = id);
create policy "profiles: insert own" on public.profiles
  for insert with check (auth.uid() = id);
create policy "profiles: update own" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

-- lesson_progress: own rows only
create policy "progress: select own" on public.lesson_progress
  for select using (auth.uid() = user_id);
create policy "progress: insert own" on public.lesson_progress
  for insert with check (auth.uid() = user_id);
create policy "progress: update own" on public.lesson_progress
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "progress: delete own" on public.lesson_progress
  for delete using (auth.uid() = user_id);

-- submissions: own rows only
create policy "submissions: select own" on public.submissions
  for select using (auth.uid() = user_id);
create policy "submissions: insert own" on public.submissions
  for insert with check (auth.uid() = user_id);
create policy "submissions: delete own" on public.submissions
  for delete using (auth.uid() = user_id);

-- lab_snippets: own rows only
create policy "snippets: select own" on public.lab_snippets
  for select using (auth.uid() = user_id);
create policy "snippets: insert own" on public.lab_snippets
  for insert with check (auth.uid() = user_id);
create policy "snippets: update own" on public.lab_snippets
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "snippets: delete own" on public.lab_snippets
  for delete using (auth.uid() = user_id);

-- teacher_reviews: users can see reviews of their own submissions; only the
-- review backend (service role) writes feedback.
create policy "reviews: select own" on public.teacher_reviews
  for select using (auth.uid() = user_id);
create policy "reviews: insert own" on public.teacher_reviews
  for insert with check (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- Auto-create a profile row when a new auth user signs up
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, split_part(new.email, '@', 1))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
