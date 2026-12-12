# Exam-prep app

Practice app for school children (first unit: Hebrew nouns, grade 4). A student picks their
school and class and types a personal code from their teacher, plays activities across three
levels, and the teacher sees progress. Teachers sign in with Google or email and are approved by
an admin; admins add schools.

## Stack

React + Vite static client (`src/`), a small Hono API on Cloudflare Workers (`worker/`), Supabase
Postgres + Auth with Row Level Security (`supabase/`). No server rendering. Media goes in R2.

## Commands

- `npm run dev` — client and Worker together on http://localhost:5173
- `npm run build` — typecheck, then build client assets and the Worker
- `npm test` — unit tests (Vitest)
- `npm run deploy:staging` / `npm run deploy:production` — check, test, build and deploy one environment
  (CI does this on merges into `staging` and `main`; branches go into `staging`, see README "Deploying")
- `npm run check:env` — fail if a credential could reach the repo
- `npm run check:rls` — access-rule checks against the local database (`npx supabase start` first)
- `npm run check:deprecations` — drops follow a released deprecation; nothing deprecated over 30 days

## Where things are

- `src/data/` — the `DataStore` interface and its two implementations (device storage, Supabase)
- `src/domain/` — pure progress rules, no React, no I/O
- `src/units/<unit>/` — a unit's activities, question generators and config
- `src/content/<unit>/` — a unit's teaching content and content-language strings
- `src/locales/` — UI strings per locale
- `worker/` — API routes that need a secret
- `supabase/migrations/` — schema and RLS; `supabase/tests/` — what the policies must prove

## Read before changing code

- `docs/overview.md` — the plan: what the app is, why this stack, costs, open risks. Update it
  in the same change when a decision in it changes.
- `.claude/rules/` — the non-negotiable decisions (architecture, accounts and login, RTL, data
  access, caching, content, privacy). Start with `accounts-and-login.md` for who can do what.
- `src/CODING_STANDARDS.md`, `src/GLOSSARY.md` — frontend
- `worker/CODING_STANDARDS.md`, `worker/GLOSSARY.md` — backend

When you add a term to the code, add it to the matching glossary in the same change.
