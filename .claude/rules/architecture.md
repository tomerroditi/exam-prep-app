# Architecture

Three request paths; two of them skip the API.

1. **Data**: browser → Supabase (Postgres over REST) with the user's session. RLS decides what
   comes back.
2. **Media**: browser → R2 by signed URL. Never through metered bandwidth.
3. **Secrets**: browser → `/api/*` on the Worker, only for work that must not run client-side
   (grading that must be trusted, admin, reports, signing media URLs, provider webhooks).

## Rules

- No server rendering and no Next.js. The client is static assets served by the Worker.
- Add an API route only when the work needs a secret. If RLS can express it, it is a direct query.
- No Node-only libraries in `worker/` (no Prisma). Use `supabase-js`, or Drizzle over the
  Supavisor pooler on port 6543 for direct Postgres connections.
- Screens never import `supabase-js` or touch `localStorage` for data. They call the `DataStore`
  in `src/data/` through the hooks in `src/app/session.tsx`.
- `src/domain/` stays pure: no React, no I/O, no content strings. It is tested with plain unit tests.
- A unit (one sub-subject of a subject, written for a grade) is self-contained under
  `src/units/<unit>/` and `src/content/<unit>/`, including its own pages. Shared code must not
  import from a specific unit, except the unit registry (`src/units/registry.ts`) and the app
  shell that mounts it.
- The catalogue of subjects and units is the registry, in code. The database stores which units
  are on for a class (`class_units`), never the catalogue (`docs/adr/0001`).
- A unit's pages are loaded on demand (`UnitDef.Pages` is lazy): a child downloads only the unit
  they open.
- Billing is out of scope, but every gated path asks `hasAccess(user, feature)`. Never write
  `if (user.isPaid)` or an equivalent check anywhere else.

## Expensive to reverse: ask before changing

- The Supabase region (cannot be moved).
- Table shapes in `supabase/migrations/` once real data exists.
- Anything that weakens or bypasses an RLS policy.
- Flattening content translations into a single-locale table.
