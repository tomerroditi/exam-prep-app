# Frontend coding standards (`src/`)

The decisions behind these are in `.claude/rules/`. This file is the day-to-day checklist.

## Structure

| Folder | Holds | May import from |
| --- | --- | --- |
| `app/` | Session, query client, data hooks | `data`, `domain`, unit config |
| `data/` | `DataStore` interface and implementations | nothing in `src` but its own files |
| `domain/` | Pure rules (progress, unlocking, recommendations) | `data/types` only |
| `content/<unit>/` | Teaching content and content strings | `i18n` |
| `units/<unit>/` | Activities, generators, unit config, the unit's `kit.tsx`, and the unit's own pages in `pages/` | `content/<unit>`, `units/kit`, `domain`, `components`, `rewards`; `pages/` also `app`, `data` types |
| `units/kit/` | The screens most units share, written once: unit home, play frame and result, quiz, question card, passage round, memory game, class progress, bonus games. A unit hands it a `UnitKit` | `domain`, `components`, `rewards`, `games`, `app`, `data` types; never a unit and never `content/<unit>` |
| `units/registry.ts` | The catalogue of subjects and units | each unit's definition |
| `components/` | Shared UI pieces | nothing unit-specific: a caller passes the unit's locale and direction |
| `games/` | Bonus games: shells that work in every unit, the page that runs one, and their catalogue | `domain`, `rewards`, `app/session`; never a unit. A unit mounts `BonusPlay` and `BonusCards` and hands them its own questions |
| `rewards/` | The celebration layer every unit shares: sounds, the mascot, bursts and streaks, confetti, big moments, sticker badges | `domain`; units and routes may import it |
| `routes/` | Screens shared by every unit, in `student/`, `teacher/` and `admin/` | anything above, but a unit only through the registry |
| `locales/` | UI strings | — |

- Screens get data through hooks in `app/session.tsx`. They never call `store`, `supabase-js` or
  `localStorage` for data. (`routes/Welcome.tsx` calls `store` sign-in methods directly; that is
  the one allowed exception.)
- `domain/` has no React, no I/O and no strings. If a function needs `t()` or `c()`, it belongs
  in a unit or a route.

## TypeScript and React

- Strict mode, no `any` (the Supabase row mappers are the one marked exception).
- Function components and hooks only. One component per file for screens and activities.
- State that is created once per round goes in `useState(() => …)`. Mutable game counters that
  should not re-render go in a `useRef`.
- Every timer goes through `useTimers()`.
- A route parameter is user input: validate it and redirect rather than trust it.
- Server state lives in TanStack Query; do not copy it into `useState`.

## Styling

- One theme for every screen, Playground, defined as tokens in `:root` of `src/styles/theme.css`.
  Rules use `var(--primary)`, `var(--ink)`, `var(--radius)` and the rest; no new raw hex values.
  The exceptions are the self-contained drawings, the per-unit activity colours and Google's
  sign-in button, which follows Google's branding.
- Logical properties only. No `left`/`right` except inside the marked drawings in `theme.css`.
- Interactive elements are real `<button>`s or links, at least 44px, usable without hover.
- State changes that matter are announced: `aria-live` on feedback, `aria-pressed` on toggles,
  `role="alert"` on form errors.
- Animations must degrade under `prefers-reduced-motion`.
- Fields and the buttons that act on them, side by side on one line, go in a `.inline-fields`
  container (`theme.css`): it gives every input, select and button the same height and lines them
  up along the bottom. Never line them up by hand with inline flex styles, margin overrides or
  `.btn.small` next to a full-size field.

## Text

- No string literals in JSX. UI text: `t()`. Teaching text: `c()`.
- User text gets `dir="auto"`; embedded opposite-direction runs get `<bdi>`.
- `<Html>` is for trusted repo content only.

## Data and caching

- Per-user data: in-memory query cache with `staleTimes.perUser`, never persisted on the device.
- Mutations invalidate the queries they affect in `onSuccess`.
- Progress is always derived from attempts with `buildProgress`; never store a running total.
- Gated features ask `hasAccess()`.

## Environment files and credentials

- The only env files in git are `.env.example` and `.dev.vars.example`. They list variable names
  with placeholders; anything named `*KEY*`, `*SECRET*`, `*TOKEN*` or `*PASSWORD*` is left empty.
- Real values live in `.env.local`, `.env.staging`, `.env.production` (client) and `.dev.vars` (Worker), which are git-ignored, and
  in the hosting provider's settings for production. Never paste a real value into code, a test,
  a doc, a commit message or an issue.
- `npm run check:env` enforces this and runs in CI. Run it before committing a change that
  touches configuration.
- If a credential is ever committed, rotate it first, then remove it. Deleting the line does not
  remove it from git history.
- A `VITE_` variable is compiled into the public bundle, so it may hold only values that are
  safe for anyone to read: the Supabase URL and the publishable (anon) key. A service-role key,
  a secret key or any third-party API secret never gets a `VITE_` name and never appears in `src/`.

## Tests

- `domain/` rules have unit tests next to them (`*.test.ts`, Vitest). A changed rule needs a
  changed or added test.
- Before calling a UI change done: play it in the browser in Hebrew, check the console is clean,
  and run `npm run build`.

## Naming

- Files: `PascalCase.tsx` for components, `camelCase.ts` otherwise.
- Use the words in `GLOSSARY.md`. If you need a new one, add it there in the same change.
