# Backend coding standards (`worker/` and `supabase/`)

The backend is two things: Postgres with Row Level Security (most of it), and a small Hono API on
Cloudflare Workers for work that needs a secret. The decisions behind these rules are in
`.claude/rules/`.

## The API stays small

- A route exists only if the work needs a secret: trusted grading, admin, reports, signing R2
  URLs, provider webhooks, scheduled jobs. Anything RLS can express is a direct client query.
- All routes live under `/api`. Everything else is static assets (`cloudflare.config.ts`).
- One file per area once there is more than one route group; mount them on the app in `index.ts`.

## Runtime

- Workers runtime, not Node. No Node-only libraries (no Prisma). Check a dependency runs on
  Workers before adding it.
- Supabase from the Worker: `supabase-js` over REST needs no pooling. A direct Postgres
  connection goes through the Supavisor pooler on port 6543.
- No global mutable state between requests.

## Authentication and authorization

- Derive the caller from the verified Supabase JWT in the `Authorization` header. Never take a
  user id from the body, the query string or a header the client controls.
- The service-role key bypasses RLS. Use it only where the route has already checked who is
  calling and what they may do, and scope every query by that user explicitly.
- Gated work calls `hasAccess(userId, feature)` from `entitlements.ts`. No other paid/free checks.
- Webhooks verify the provider's signature before reading the payload.

## Secrets and bindings

- Declared in `cloudflare.config.ts` and in the `Bindings` type, listed in `.dev.vars.example`,
  set in production as Worker secrets (Cloudflare dashboard or CLI). Never in the repo, never in a `VITE_` variable.
- Declare a secret in the same change as the code that reads it: a declared secret is required
  for `npm run dev`.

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
- Read secrets from the Worker's bindings (`c.env`), never from a literal. Do not log them, and
  do not return them in a response or an error body.

## Responses and caching

- JSON in, JSON out, with a real status code. Errors are `{ "error": "<code>" }` with a stable
  code the client can translate; no user-facing prose from the API.
- Per-user responses: `Cache-Control: private, no-store`.
- Shared content may use the Cache API with a long TTL.
- Media is never proxied: return a short-lived signed R2 URL and let the browser fetch it.

## Database (`supabase/`)

- Every table has RLS enabled in the migration that creates it.
- One migration per change; never edit an applied migration.
- Policy helpers are `SECURITY DEFINER` with `set search_path = ''`.
- `attempts` is append-only. Aggregates go in `progress_summaries`, written by the nightly job.
- Human-readable content goes in `*_translations` tables keyed by locale.
- Each policy has allowed and refused cases in `supabase/tests/`.
- Until point-in-time recovery is bought, a nightly `pg_dump` to R2 runs on a Cron Trigger.

## Logging and privacy

- Never log names, scores, tokens or request bodies. Log ids and error codes.
- Transactional email goes through Resend or Brevo, never a self-hosted sender.

## Naming

- Routes: lowercase, hyphenated, plural nouns (`/api/media-urls`).
- SQL: `snake_case`, plural table names, `<table>_<action>` policy names.
- Use the words in `GLOSSARY.md`; add new ones in the same change.
