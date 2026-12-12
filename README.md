# Exam-prep app

A practice app for school children. A student picks their school and class, types a personal
code from their teacher, learns a topic and plays activities across three levels, and the teacher
sees how each child is doing.

The plan behind it (stack, reasons, costs, open risks) is in [docs/overview.md](docs/overview.md).

**V0 content:** Hebrew nouns for grade 4 (שמות עצם – כיתה ד׳): a lesson page, five quiz types, a
find-the-nouns passage and five games, at three difficulty levels. Teaching content © Almog Ezra.

## Run it

```
npm install
npm run dev
```

Open http://localhost:5173. With no Supabase project configured the app runs in **demo mode**:
accounts and progress are saved on the device only, a demo school exists, and the first teacher
account is an approved admin.

1. Choose "אני מורה" (I'm a teacher), create an account, choose the school, add a class
   (grade and number) and add students. Each student gets a personal code.
2. Sign out, choose "אני תלמיד/ה" (I'm a student), pick the school, grade and class, type a
   code, and play.
3. Sign back in as the teacher to see the class's progress.

## Who signs in how

| Who | Signs in with | Can do |
| --- | --- | --- |
| Student | School, grade, class number, and a personal code from the teacher | Learn, play, see their own progress. Works on any device |
| Teacher | Google, or email + password | After an admin approves: add a class in their school, add students, print codes, see progress |
| Admin | Same as a teacher | Approve or reject teachers, add schools, grant admin |

The first admin is set once by hand (see `supabase/README.md`). The full rules are in
`.claude/rules/accounts-and-login.md`.

Other commands: `npm test` (unit tests), `npm run build` (typecheck and build),
`npm run deploy:staging`, `npm run deploy:production` (check, test, build and deploy one environment).

> **Windows:** if `npm run dev` fails with `SQLITE_CANTOPEN`, the project path is too long for the
> local Worker runtime. Move the project to a shorter path, or set `CF_STATE_DIR` to a short
> folder (for example `C:\cf-state`).

## Stack

| Layer | Choice |
| --- | --- |
| Client | React + Vite, static assets, installable PWA |
| API | Hono on Cloudflare Workers, under `/api`, only for work that needs a secret |
| Database and identity | Supabase Postgres + Auth |
| Authorization | Postgres Row Level Security |
| Media | Cloudflare R2 by signed URL |
| Caching | TanStack Query; Cloudflare Cache API for shared content |
| Languages | i18next; Hebrew and English UI, right-to-left and left-to-right |

The browser talks to Postgres directly and the database enforces access, so the API stays small.
There is no server rendering: the app sits behind a login and SEO is irrelevant.

## Layout

```
src/
  app/        session and data hooks
  data/       DataStore interface; device-storage and Supabase implementations
  domain/     pure progress rules (unlocking, stars, recommendations) + tests
  units/      one folder per unit: activities, question generators, config
  content/    one folder per unit: teaching content and its strings
  routes/     screens
  locales/    UI strings per language
worker/       Hono API
supabase/     migrations (schema + RLS) and the policy tests
.claude/      project rules and skills for coding agents
```

Conventions: `src/CODING_STANDARDS.md` and `src/GLOSSARY.md` for the frontend,
`worker/CODING_STANDARDS.md` and `worker/GLOSSARY.md` for the backend.

## Status

See "Environments" below for where it runs.

Working in V0:

- All twelve activities of the nouns unit, three levels, level unlocking and stars
- Student sign-in by school, grade, class and personal code; the same code works on any device
- Teacher sign-in by email (and Google once the provider is switched on), pending until an admin
  approves; admin screen for approving teachers and adding schools
- Attempts saved per round with per-topic tallies; progress derived from attempts
- Teacher dashboard: classes, student list with printable personal codes, new code for a lost
  one, per-student progress, weak topics, unlock-all switch
- Hebrew and English interface, RTL/LTR, self-hosted fonts, installable PWA shell

Database: both migrations are applied to **staging**; `supabase/tests/rls.sql` (97 checks) runs
in CI on every pull request, and `src/data/supabaseStore.ts` has been run end to end (teacher sign-up, admin
approval, class, students, sign-in by code on two devices, attempts, roster, new code, rejection).
**Production still has the first migration only** until this change is merged. Anonymous sign-ins
and Google sign-in are on in both projects; "Confirm email" is off until custom SMTP is configured.

Not built yet: parent accounts, R2 media, the nightly summary job, the iOS install hint, custom
SMTP and backups.

## Environments

| | Site | Supabase project | Env file |
| --- | --- | --- | --- |
| Production | https://exam-prep-app.tomerroditi1.workers.dev | `exam-prep-app` | `.env.production` |
| Staging | https://exam-prep-app-staging.tomerroditi1.workers.dev | `exam-prep-staging` | `.env.staging` |
| Local dev | http://localhost:5173 | staging (or none: demo mode) | `.env.local` |

Both Supabase projects are in EU (Frankfurt) and carry the same migrations. Staging data is
throwaway. Local development never points at production.

The env files are git-ignored. They hold only the project URL and the publishable key, which are
public values: copy them from the Supabase dashboard (Project Settings → API Keys) whenever a
machine needs them. `.env.example` lists the names. Real secrets (none yet) go in Cloudflare's
Worker secrets and GitHub Actions secrets, never in a file.

## Deploying

A change goes: branch → pull request → CI → merge to `main` → staging → production.

- **Pull request.** CI builds and tests the client, and starts a throwaway database: every
  migration from scratch, then `supabase/tests/rls.sql`. It also fails if a migration that is
  already on the base branch was edited. `main` is protected: both checks must pass.
- **Merge to `main`.** The `Staging` workflow applies new migrations to the staging database and
  deploys the staging Worker. This is the only way anything reaches staging, so staging's schema
  always equals `main`. Do not apply a migration to staging by hand, and do not point a branch's
  schema change at it: other branches' previews share that database.
- **Production** is still by hand: apply the migration, then `npm run deploy:production`
  (issue #1).
- **Migrations must not break the code that is already running.** Add first; remove in a later
  change, once nothing deployed reads the old thing.

The `Staging` workflow needs the `staging` GitHub environment (Settings → Environments):

| Kind | Name | Where it comes from |
| --- | --- | --- |
| Variable | `SUPABASE_PROJECT_REF`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` | public values of the staging project |
| Secret | `SUPABASE_ACCESS_TOKEN` | Supabase → Account → Access Tokens |
| Secret | `SUPABASE_DB_PASSWORD` | Supabase → staging project → Database settings |
| Secret | `CLOUDFLARE_API_TOKEN` | Cloudflare → API Tokens, "Edit Cloudflare Workers" template |
| Secret | `CLOUDFLARE_ACCOUNT_ID` | Cloudflare dashboard → Workers → Account ID |

To run the database checks yourself (needs Docker and `psql`): `npx supabase start`, then
`npm run check:rls`.

## Connecting Supabase

1. Create a project. **The region cannot be changed later**: pick it for the market and any
   data-residency rules, not for latency.
2. Set the auth settings listed in `supabase/README.md` (anonymous sign-ins, Google, redirect
   URLs, confirm email).
3. Apply the migrations: `npx supabase link` then `npx supabase db push --remote`.
4. Run `supabase/tests/rls.sql` in the SQL editor and read the results.
5. Copy `.env.example` to the env file for that environment (see above) and fill in the URL and the publishable key. The
   app switches from demo mode to Supabase on the next start.
6. Sign up in the app and make yourself the first admin (one SQL line in `supabase/README.md`).

## Decisions to make before a pilot

- Whether Israeli Ministry of Education rules require local hosting (the project is in Frankfurt).
- Whether YouTube is reachable on the pilot school's network.
- Point-in-time recovery, or the nightly dump to R2, before the first real class.
