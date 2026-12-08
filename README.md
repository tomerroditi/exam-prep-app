# Exam-prep app

A practice app for school children. Students join their class with a code, learn a topic, play
activities across three levels, and their teacher sees how each child is doing.

**V0 content:** Hebrew nouns for grade 4 (שמות עצם – כיתה ד׳): a lesson page, five quiz types, a
find-the-nouns passage and five games, at three difficulty levels. Teaching content © Almog Ezra.

## Run it

```
npm install
npm run dev
```

Open http://localhost:5173. With no Supabase project configured the app runs in **demo mode**:
accounts and progress are saved on the device only.

1. Choose "אני מורה" (I'm a teacher), create an account, create a class. You get a join code.
2. Sign out, choose "אני תלמיד/ה" (I'm a student), enter the code and a name, and play.
3. Sign back in as the teacher to see the class's progress.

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
- Class-code sign-in for students, email sign-in for teachers
- Attempts saved per round with per-topic tallies; progress derived from attempts
- Teacher dashboard: classes, join codes, per-student progress, weak topics, unlock-all switch
- Hebrew and English interface, RTL/LTR, self-hosted fonts, installable PWA shell

Database: the schema and policies are applied to the hosted Supabase project (EU, Frankfurt), and
`supabase/tests/rls.sql` passes against it. `src/data/supabaseStore.ts` has been run against it
end to end (teacher sign-up, class, two students joining, attempts, roster, unlock-all, a second
teacher seeing nothing). Anonymous sign-ins are on; "Confirm email" is off while developing.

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

A change goes: branch → apply any migration to staging and run `supabase/tests/rls.sql` there →
`npm run deploy:staging` and try it → merge to `main` → apply the migration to production →
`npm run deploy:production`. Moving the deploys into GitHub Actions is tracked in issue #1.

## Connecting Supabase

1. Create a project. **The region cannot be changed later**: pick it for the market and any
   data-residency rules, not for latency.
2. Set the two auth switches listed in `supabase/README.md` (anonymous sign-ins, confirm email).
3. Apply the migration: `npx supabase link` then `npx supabase db push`.
4. Run `supabase/tests/rls.sql` in the SQL editor and read the results.
5. Copy `.env.example` to the env file for that environment (see above) and fill in the URL and the publishable key. The
   app switches from demo mode to Supabase on the next start.

## Decisions to make before a pilot

- How a student returns on a second device (today a new device is a new student in Supabase mode).
- Whether Israeli Ministry of Education rules require local hosting (the project is in Frankfurt).
- Whether YouTube is reachable on the pilot school's network.
- Point-in-time recovery, or the nightly dump to R2, before the first real class.
