-- CodeQuest project choices — ONLY for deployments that already ran the
-- original migration 002 (from the main v4 zip) before the v4-lang delta
-- arrived. If you run the 002 file that ships IN the v4-lang delta, it
-- already contains everything below — skip this file.
-- Safe to run once: table/column adds are idempotent and the policies
-- are created only if missing.

create table if not exists public.project_choices (
  user_id uuid not null references auth.users (id) on delete cascade,
  path_id text not null,
  project_id text not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, path_id)
);

create index if not exists project_choices_user_idx on public.project_choices (user_id);

alter table public.project_choices enable row level security;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'project_choices' and policyname = 'project choices: select own') then
    create policy "project choices: select own" on public.project_choices
      for select using (auth.uid() = user_id);
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'project_choices' and policyname = 'project choices: insert own') then
    create policy "project choices: insert own" on public.project_choices
      for insert with check (auth.uid() = user_id);
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'project_choices' and policyname = 'project choices: update own') then
    create policy "project choices: update own" on public.project_choices
      for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'project_choices' and policyname = 'project choices: delete own') then
    create policy "project choices: delete own" on public.project_choices
      for delete using (auth.uid() = user_id);
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'project_choices' and policyname = 'project choices: select public profile') then
    create policy "project choices: select public profile" on public.project_choices
      for select using (exists (
        select 1 from public.profiles p where p.id = user_id and p.profile_public = true
      ));
  end if;
end $$;

alter table public.certificates add column if not exists project_name text;
