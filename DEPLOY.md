# Deploying CodeQuest — go-live guide

CodeQuest is a standard Next.js (App Router, TypeScript) app with a Supabase
(Postgres + Auth) backend. The free tiers of **Vercel** (hosting) and
**Supabase** (database + accounts) are enough to run it publicly. No code
changes are needed to go live — only accounts and environment variables,
which is why those steps below are yours (they need your own logins).

Total time: roughly 20–30 minutes.

---

## Step 1 — Create the Supabase project (database + accounts)

1. Go to https://supabase.com and sign up / sign in (free).
2. Click **New project**. Pick a name (e.g. `codequest`), a database password
   (save it in your password manager — you won't need it day-to-day), and the
   region closest to your users. Create the project and wait ~2 minutes for it
   to provision.
3. In the project dashboard, open **SQL Editor → New query**, paste the entire
   contents of `supabase/migrations/001_initial_schema.sql` from this repo,
   and click **Run**. This creates the tables (`profiles`, `lesson_progress`,
   `submissions`, `lab_snippets`, `teacher_reviews`), the row-level security
   policies (each user can only see their own data), and the trigger that
   auto-creates a profile at sign-up.
4. Open **Settings → API** and copy two values for Step 3:
   - **Project URL** (looks like `https://abcdefgh.supabase.co`)
   - **anon public** key (a long `eyJ...` string)

Optional: under **Authentication → Providers → Email** you can turn off
"Confirm email" if you want sign-ups to work instantly without an inbox step.

## Step 2 — Put this code in a Git repo

Vercel deploys from Git. If this folder isn't a repo yet:

```bash
cd codequest-deploy
git init && git add . && git commit -m "CodeQuest"
```

Then create a repo on GitHub and push (GitHub's UI walks you through it), or
use the GitHub CLI: `gh repo create codequest --private --source=. --push`.

(You can also deploy without Git using the Vercel CLI — `npx vercel` from this
folder — but the Git route gives you automatic redeploys on every push.)

## Step 3 — Deploy on Vercel

1. Go to https://vercel.com and sign up / sign in (free, "Hobby" plan).
2. Click **Add New → Project** and import your `codequest` GitHub repo.
   Vercel auto-detects Next.js; leave the build settings at their defaults.
3. Before deploying, open **Environment Variables** and add:
   - `NEXT_PUBLIC_SUPABASE_URL` = the Project URL from Step 1
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = the anon public key from Step 1
4. Click **Deploy**. In about a minute you'll get a live URL like
   `https://codequest-xyz.vercel.app`. That URL is public — send it to anyone.

## Step 4 — Point Supabase Auth at your live URL

So sign-in redirects work on the real domain:

1. In Supabase: **Authentication → URL Configuration**.
2. Set **Site URL** to your Vercel URL from Step 3.
3. Add the same URL (and `http://localhost:3000` for local dev) under
   **Redirect URLs**.

## Step 5 (optional) — Custom domain

In Vercel: **Project → Settings → Domains → Add** your domain and follow the
DNS instructions (one CNAME or A record at your registrar). Then update the
Supabase Site URL from Step 4 to the custom domain.

## Updating an existing install to v4 (pro features)

If you already deployed CodeQuest with migration 001, one extra step adds
the v4 features (dashboard, streaks/XP/badges, quizzes, flashcards,
certificates, public profiles):

1. In Supabase: **SQL Editor → New query**, paste the entire contents of
   `supabase/migrations/002_pro_features.sql`, and click **Run**. It only
   adds new tables/columns and policies; nothing from 001 is changed or
   deleted. Without it, the app still runs — the new features simply fall
   back to saving in the browser (local mode) per feature.
2. Upload the v4 files to your GitHub repo (keeping each file in its
   matching folder) and let Vercel redeploy. **No new environment
   variables are needed.**

Certificate links and public profiles are opt-in by design: certificates
are readable by anyone who has the (unguessable) link, and profiles are
private until a learner turns on "Public profile" in Settings.

Project choices (which of a path's 3 project tracks a learner picked)
live in the `project_choices` table — created by the project-choices
section at the end of migration 002 as shipped in the v4 add-on delta.
If you already ran the original 002 from the main v4 zip, run
`003_project_choices.sql` instead (it adds only the missing pieces).
Choices are framing only: progress, XP and certificates stay per-path,
and certificates record the chosen track's name at issue time in the
nullable `certificates.project_name` column.

## Optional features and their switches

- **Hints-only AI tutor (live mode)** — set the server-side env var
  `ANTHROPIC_API_KEY` in Vercel (**Settings → Environment Variables**, do NOT
  prefix it with NEXT_PUBLIC_) and optionally `ANTHROPIC_MODEL`. Without it,
  the tutor runs in offline mode and returns guided self-help prompts built
  from each lesson's objectives. The tutor's system prompt contractually
  forbids giving solutions; it only hints.
- **Code Lab multi-language runner** — the Lab is a general playground:
  Python, JavaScript and SQL run in the browser; TypeScript, C, C++, Java,
  C#, Go, Rust, Ruby, PHP, Swift and Kotlin compile and run on a
  Judge0-compatible runner that the app calls server-side via `/api/runner`.
  It defaults to the public Judge0 CE instance (`https://ce.judge0.com`), so
  **no configuration is required**. To use your own runner instead, set the
  server-side env var `JUDGE0_URL` in Vercel (do NOT prefix it with
  NEXT_PUBLIC_). C/C++ debugging runs a real GDB batch session on the runner
  (break at main, next + info locals, continue) and shows the transcript in
  the Lab. One honest caveat: the public Judge0 CE images include GCC but
  **not** the `gdb` binary, so on the default runner the Lab's Debug button
  for C/C++ explains that and shows a reference GDB session instead; live
  GDB works as soon as `JUDGE0_URL` points at a runner whose images include
  gdb. (The old `NEXT_PUBLIC_CODE_RUNNER_URL` switch is retired.)
- **Teacher review queue** — when a signed-in learner submits work with
  "Teacher review queue" selected, the submission is stored and a row is
  added to `teacher_reviews` with status `pending`. A reviewer (you) can read
  the queue and write feedback directly in the Supabase Table Editor
  (`teacher_reviews.feedback`, set `status` to `reviewed`); building a
  reviewer UI on top of that table is a straightforward next feature.

## Running locally

```bash
cp .env.example .env.local   # fill in the two Supabase values (or leave blank for local-only mode)
npm install
npm run dev                  # http://localhost:3000
```

Without Supabase values the app runs in **local mode**: everything works,
progress and snippets save in the browser's localStorage, and the sign-in
pages explain that accounts aren't configured.

## Free-tier limits (honest version)

- **Vercel Hobby**: free for personal projects; includes a generous build/
  bandwidth allowance. Note the Hobby plan's terms are for non-commercial
  use — if CodeQuest becomes a business, the Pro plan (~$20/mo) is the
  intended tier.
- **Supabase Free**: 500 MB database, 50,000 monthly active users for auth,
  and projects **pause after ~1 week of inactivity** (they wake on the next
  visit with a short delay; a tiny bit of regular traffic avoids it). More
  than enough to launch and grow an initial audience.
- **Pyodide (Python in the browser)** loads from a public CDN at runtime;
  it's free, but the first Python run in a session downloads ~10 MB of
  runtime, so it takes a few seconds once.

## Updating the site

Push to your Git repo's main branch — Vercel rebuilds and redeploys
automatically. Curriculum content lives in `content/*.json` (paths, modules,
lessons, exercises, tests) with its model documented in `content/types.ts`;
adding or editing lessons needs no code changes anywhere else.
