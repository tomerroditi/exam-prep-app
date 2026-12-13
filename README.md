# Exam-prep app

A practice app for school children. A student picks their school and class, types a personal
code from their teacher, learns a topic and plays activities across three levels, and the teacher
sees how each child is doing.

The plan behind it (stack, reasons, costs, open risks) is in [docs/overview.md](docs/overview.md).

**V0 content:** Hebrew nouns for grade 4 (שמות עצם – כיתה ד׳): a lesson page, five quiz types, a
find-the-nouns passage and five games, at three difficulty levels. A second unit, Hebrew
connectives (מילות קישור – כיתה ד׳), has a dictionary, four question kinds and a reading passage.
A third, persons, tenses and the imperative (גופים, זמנים וציווי – כיתה ד׳), has a lesson with a
conjugation table, five question kinds and a reading passage. A fourth, referents (מאזכרים –
כיתה ד׳), has a lesson, the three parts of a worksheet and eight extra games, with no levels.
Teaching content © Almog Ezra.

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
| Admin | Same as a teacher | Approve or reject teachers, add schools (or decide teachers' school requests), grant admin |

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
  routes/     shared screens (student/, teacher/, admin/)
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
- The connectives unit (מילות קישור): dictionary, five scored activities, three levels
- The persons, tenses and imperative unit (גופים, זמנים וציווי): lesson, six scored activities, three levels
- The referents unit (מאזכרים): lesson, three parts and eight extra games, one level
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

A change goes: feature branch → pull request into `staging` → preview → staging → release pull
request into `main` → production. `staging` is the default branch.

| Branch | Deploys | Database | When |
| --- | --- | --- | --- |
| feature branch | a preview URL, posted on its pull request | staging, or none (demo mode) | every push |
| `staging` | the staging site | staging | every merge |
| `main` | the production site | production | every merge |

- **Pull request into `staging`.** CI builds and tests the client, and starts a throwaway
  database: every migration from scratch, then `supabase/tests/rls.sql`. It fails if a
  migration already on `staging` was changed, if a new migration does not sort after the newest
  one there, and on the deprecation rules below. `staging` is protected: the checks must pass
  and the branch must be up to date with `staging` before it merges.
- **Preview.** The `Preview` workflow builds the pull request merged into `staging` and uploads
  it as a version of the staging Worker at `https://pr-<number>-exam-prep-app-staging.<subdomain>.workers.dev`,
  then posts the link on the pull request. It uses the staging database, unless the branch adds
  a migration: then the preview is in demo mode (no database), because a branch's migrations
  never run on the shared staging database.
- **Merge into `staging`.** The `Staging` workflow applies new migrations to the staging
  database and deploys the staging site. This is the only way anything reaches staging. Do not
  apply a migration to staging by hand.
- **Release: a pull request from `staging` into `main`**, merged with a merge commit, never
  squashed (squashing gives `main` commits `staging` does not have). CI fails any other pull
  request into `main`. Hotfixes go through `staging` too. Before merging a release that drops or
  rewrites data, stop and get the owner's yes.
- **Merge into `main`.** Merging the release pull request is the decision to ship: there is no
  second approval. The `Production` workflow checks that the last successful `Staging` run already had
  every migration, saves the production schema as a workflow artifact, applies the migrations
  and deploys production. Data backups are Supabase's (daily on the Pro plan), never a GitHub
  artifact: children's data does not leave the EU.
- **Migrations must not break the code that is already running.** The code that is live while a
  migration runs is the previous release, so migrations only add. Removing goes in three
  releases, below.

### Commit messages and pull request titles

Commits and pull request titles follow [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<optional scope>)<optional !>: <what the change does>
```

- **Types**: `feat` (something a student, teacher or admin can now do or see), `fix` (a bug),
  `perf`, `refactor` (no behaviour change), `test`, `docs`, `style` (formatting only, not CSS
  work: a visual change is `feat` or `fix`), `build`, `ci`, `chore`, `revert`.
- **Scope** (optional): the area, in lower case: a unit id (`feat(connectives): …`), or one of
  `kit`, `games`, `rewards`, `student`, `teacher`, `admin`, `data`, `domain`, `worker`, `db`,
  `i18n`, `deps`.
- **`!`** marks a breaking change: a migration that drops or rewrites data (the contract step
  below), or an `/api/*` route that changes shape. Explain it in a `BREAKING CHANGE:` line in the body.
- **Description**: imperative, in English, no full stop, the whole line at most 72 characters.
  Hebrew unit names may follow in brackets, as now.
- **Body** (optional, after a blank line): why, and anything a reviewer cannot see in the diff.
- No child's name, code or id, and no credential, in a message (`.claude/rules/children-and-privacy.md`).

The title of a pull request into `staging` must follow the same form: a squash merge makes it the
commit on `staging`. CI checks it (the `pr-title` job in `.github/workflows/pr-checks.yml`), and
checks it again when the title is edited, so a fixed title needs no new push. The release pull request from `staging`
into `main` is exempt; title it `release: <date>`.

The types map to semantic versions — `fix` and `perf` a patch, `feat` a minor, `!` a major — so
release notes and a version number can be generated from the history later. Nothing bumps
`package.json`'s version yet.

```
feat(referents): add the matching game (מאזכרים)
fix(student): keep room for the captcha on narrow phones
feat(db)!: drop students.nickname
```

### Removing a table, column or function

1. **Expand**: add the new thing. The code keeps using the old one, or writes both.
2. **Stop using**: the code no longer reads or writes the old thing, and a migration marks it:
   `comment on column students.nickname is 'deprecated 2026-12-12: replaced by display_name';`
3. **Contract**, in a later release: a migration drops it.

`scripts/check-deprecations.mjs` enforces it on every pull request: a migration may drop
something only if a migration already on `main` (that is, in production) marked it deprecated,
and nothing stays deprecated longer than 30 days without a drop. It cannot find a column the code
stopped using without marking it: marking it is part of the change that stops using it. Dropping
data still needs the owner's yes (`.claude/rules/architecture.md`).

### GitHub settings this depends on

- Branches: `staging` is the default branch. `staging` and `main` are protected: pull request
  required, the CI checks required, "Require branches to be up to date before merging" on.
- Environments (Settings → Environments): `staging` and `production`, each with the values
  below from its own projects. `production` accepts deployments from `main` only, so nothing but
  a merged release reaches it.

| Kind | Name | Where it comes from |
| --- | --- | --- |
| Variable | `SUPABASE_PROJECT_REF`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` | public values of the environment's project |
| Variable | `VITE_TURNSTILE_SITE_KEY` (optional) | the Turnstile widget's site key |
| Variable | `VITE_CONTACT_EMAIL` (optional, production) | the address shown on /privacy and /terms |
| Variable | `WORKERS_DEV_SUBDOMAIN` (optional, staging) | Cloudflare → Workers → workers.dev subdomain; only if a preview cannot find its URL |
| Secret | `SUPABASE_ACCESS_TOKEN` | Supabase → Account → Access Tokens |
| Secret | `SUPABASE_DB_PASSWORD` | Supabase → the environment's project → Database settings |
| Secret | `CLOUDFLARE_API_TOKEN` | Cloudflare → API Tokens, "Edit Cloudflare Workers" template |
| Secret | `CLOUDFLARE_ACCOUNT_ID` | Cloudflare dashboard → Workers → Account ID |

For previews, the staging Supabase project's Redirect URLs also list
`https://*-exam-prep-app-staging.<subdomain>.workers.dev/**`, and if staging uses Turnstile, the
widget's hostnames include `<subdomain>.workers.dev`.

To run the database checks yourself (needs Docker and `psql`): `npx supabase start`, then
`npm run check:rls` and `npm run check:deprecations`. A preview by hand:
`node scripts/deploy.mjs preview <alias> [--demo]`.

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
