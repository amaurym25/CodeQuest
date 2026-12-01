# CodeQuest (standalone deployment)

The deployable, self-hosted edition of CodeQuest: an Odin-Project-style
coding learning platform with 8 paths and 155 lessons — Software Engineering,
Data Engineering, Cybersecurity, and company tracks for IBM, Google, Meta,
Microsoft, and SpaceX.

**Stack:** Next.js 15 (App Router, TypeScript) + Supabase (Postgres + Auth),
designed for one-click deployment to Vercel's free tier.

**To go live, follow [DEPLOY.md](./DEPLOY.md).** It takes ~20–30 minutes and
requires only your own free Supabase and Vercel accounts.

## What's inside

- `app/` — pages: home (paths + progress), path & lesson views, Basics
  (plain-language topics), Practice (12 LeetCode-style problems), Resources,
  Code Lab (runner + Python step debugger + snippets), login/signup, and the
  `/api/tutor` endpoint (hints-only AI tutor, env-gated).
- `content/` — the entire curriculum as data: `types.ts` documents the model;
  one JSON per path plus `basics.json`, `practice.json`, `resources.json`.
- `lib/` — Supabase clients, progress sync (localStorage + database),
  the exercise test harness (JavaScript sandbox, Pyodide Python, a built-in
  mini SQL engine, rubric checks for C), and the SQL engine itself.
- `supabase/migrations/` — the database schema with row-level security.

## Content completeness

- **Complete, full lessons:** Software Engineering (20) and Data Engineering
  (19) — full bodies, worked examples, and test-checked exercises throughout.
- **Full structure with authored lessons:** Cybersecurity (22), IBM (19),
  Google (19), Meta (19), Microsoft (19), SpaceX (18) — every lesson has a
  real summary, objectives, connections, teaching body, and (where the lesson
  is code-shaped) a checked exercise; some company-track lessons are
  concept-only by design (reading/design lessons carry no exercise, which the
  UI states plainly).
- Basics (10 plain-language topics), Practice (12 problems with tests and
  help links), and Resources (12 topic collections) are complete.

Known honest limits: C#/.NET, Db2, BigQuery, and T-SQL can't execute in a
browser sandbox, so those tracks teach the real concepts on the runnable
stack (JS/Python/SQL) with dialect differences called out in the lessons;
C is structure-checked in lessons and compiles via an optional external
runner in the Code Lab (see DEPLOY.md).
