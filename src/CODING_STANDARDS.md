# Frontend coding standards (`src/`)

The decisions behind these are in `.claude/rules/`. This file is the day-to-day checklist.

## Structure

| Folder | Holds | May import from |
| --- | --- | --- |
| `app/` | Session, query client, data hooks | `data`, `domain`, unit config |
| `data/` | `DataStore` interface and implementations | nothing in `src` but its own files |
| `domain/` | Pure rules (progress, unlocking, recommendations) | `data/types` only |
| `content/<unit>/` | Teaching content and content strings | `i18n` |
| `units/<unit>/` | Activities, generators, unit config | `content/<unit>`, `domain`, `components` |
| `components/` | Shared UI pieces | `content` helpers |
| `routes/` | Screens | anything above |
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

- Logical properties only. No `left`/`right` except inside the marked drawings in `theme.css`.
- Interactive elements are real `<button>`s or links, at least 44px, usable without hover.
- State changes that matter are announced: `aria-live` on feedback, `aria-pressed` on toggles,
  `role="alert"` on form errors.
- Animations must degrade under `prefers-reduced-motion`.

## Text

- No string literals in JSX. UI text: `t()`. Teaching text: `c()`.
- User text gets `dir="auto"`; embedded opposite-direction runs get `<bdi>`.
- `<Html>` is for trusted repo content only.

## Data and caching

- Per-user data: in-memory query cache with `staleTimes.perUser`, never persisted on the device.
- Mutations invalidate the queries they affect in `onSuccess`.
- Progress is always derived from attempts with `buildProgress`; never store a running total.
- Gated features ask `hasAccess()`.

## Tests

- `domain/` rules have unit tests next to them (`*.test.ts`, Vitest). A changed rule needs a
  changed or added test.
- Before calling a UI change done: play it in the browser in Hebrew, check the console is clean,
  and run `npm run build`.

## Naming

- Files: `PascalCase.tsx` for components, `camelCase.ts` otherwise.
- Use the words in `GLOSSARY.md`. If you need a new one, add it there in the same change.
