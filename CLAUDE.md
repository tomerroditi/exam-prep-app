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
- `src/units/<unit>/` — a unit's activities, question generators, config and its own pages
- `src/units/kit/` — the screens most units share (unit home, play, result, class progress)
- `src/units/registry.ts` — the catalogue of subjects and units
- `src/games/` — bonus games: shells that work in every unit with the unit's own questions
- `src/rewards/` — the celebration layer: sounds, the mascot, bursts, confetti, sticker badges
- `src/routes/` — shared screens: `student/`, `teacher/`, `admin/` (the control panel)
- `src/content/<unit>/` — a unit's teaching content and content-language strings
- `src/locales/` — UI strings per locale
- `worker/` — API routes that need a secret
- `supabase/migrations/` — schema and RLS; `supabase/tests/` — what the policies must prove

## Read before changing code

- `docs/overview.md` — the plan: what the app is, why this stack, costs, open risks, and the
  roadmap. Update it in the same change when a decision in it changes.
- `docs/adr/` — decisions that are hard to reverse, one short file each.
- `.claude/rules/` — the non-negotiable decisions (architecture, accounts and login, RTL, data
  access, caching, content, privacy). Start with `accounts-and-login.md` for who can do what.
- `src/CODING_STANDARDS.md`, `src/GLOSSARY.md` — frontend
- `worker/CODING_STANDARDS.md`, `worker/GLOSSARY.md` — backend

When you add a term to the code, add it to the matching glossary in the same change.

## Development flow

We follow Matt Pocock's skills (the `mattpocock-skills` plugin, enabled in `.claude/settings.json`).
Not sure which step fits? Run `/ask-matt`.

1. **Align**: `/grill-with-docs` on the idea. It records new terms in the matching glossary and
   hard-to-reverse decisions as ADRs in `docs/adr/`. Detour through `/prototype` when a question
   needs running code to answer.
2. **Plan** (work bigger than one session): `/to-spec`, then `/to-tickets`. Both publish to GitHub
   Issues. Keep steps 1–2 in one context window.
3. **Build**: `/implement` per ticket (clear context between tickets), or `/implement-spec` for a
   whole spec. Code is written test-first with `/tdd`, and checked with `/code-review` against
   `src/CODING_STANDARDS.md`, `worker/CODING_STANDARDS.md` and the issue.
4. **Ship**: PRs into `staging` (README "Deploying"); `/pr` shapes the body. Commit messages
   and PR titles are Conventional Commits (`feat(scope): …`, README "Commit messages and pull
   request titles"); CI checks the PR title.
5. **Look back**: `/retro` after a build, especially one that went sideways.

On-ramps: `/triage` for incoming bug reports and requests, `/diagnosing-bugs` for hard bugs,
`/wayfinder` for an effort too foggy for one session. `/improve-codebase-architecture` when there
is time for upkeep.

The project skills in `.claude/skills/` (`add-activity`, `add-api-route`, `add-ui-text`,
`change-schema`) still apply inside the Build step, and `.claude/rules/` outranks any skill.

## Agent skills

### Issue tracker

Issues and specs live in GitHub Issues on `tomerroditi/exam-prep-app`, via `gh`. See `docs/agents/issue-tracker.md`.

### Triage labels

The five default labels: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Multi-context: `GLOSSARY-MAP.md` points at `src/GLOSSARY.md` and `worker/GLOSSARY.md`; ADRs in `docs/adr/`. See `docs/agents/domain.md`.
