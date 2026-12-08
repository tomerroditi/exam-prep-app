---
paths:
  - "supabase/**"
  - "src/data/**"
  - "worker/**"
---

# Data access and Row Level Security

The policies are the entire authorization model. A mistake here is a data leak, not a bug.

- Every table has RLS enabled in the migration that creates it. No exceptions, including lookup tables.
- Schema and policies come before UI. A screen for data without a tested policy does not ship.
- Each new or changed policy gets a line in `supabase/tests/rls_checklist.md` and a test that runs
  with a real session token for every role: allowed cases and, more importantly, refused cases.
- Cross-table checks inside a policy go through a `SECURITY DEFINER` helper with
  `set search_path = ''` (`is_teacher_of`, `is_parent_of`, `owns_class`, `is_enrolled_in`), never an
  inline subquery on another RLS-protected table (it recurses).
- Wrap `auth.uid()` as `(select auth.uid())` in policies so it is evaluated once per statement.
- The service-role key exists only in the Worker. It never appears in `src/`, in a `VITE_` variable
  or in the repo.
- Client-side filters (`.eq("student_id", …)`) narrow results; they are never the security boundary.

## Shapes agreed in the design doc

- `attempts` is append-only. Progress is derived from it; nothing stores mutable "current progress"
  on the client. Teacher dashboards read `progress_summaries`, filled nightly by a Cron Trigger.
- Content is stored language-neutral with a `*_translations` table keyed by locale, from the
  first migration.
- `entitlements` is keyed by user or class with a feature and a valid-until date.
- Roles: `student` (anonymous auth + `join_class`), `teacher`, `parent`. A student account is
  created only by `join_class()`.

## Migrations

- One migration per change, created with `npx supabase migration new <name>`. Never edit a
  migration that has been applied to the hosted project.
- Update `src/data/types.ts`, both `DataStore` implementations and the glossaries in the same change.

## Before real student data

- Point-in-time recovery on (or the nightly `pg_dump` to R2 as the stopgap).
- Custom SMTP for auth email (Resend or Brevo). Never self-host transactional email.
