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
  `set search_path = ''` (`is_teacher_of`, `is_parent_of`, `owns_class`, `is_enrolled_in`,
  `is_admin`, `is_approved_teacher`, `my_school_id`, `current_student_id`), never an inline
  subquery on another RLS-protected table (it recurses).
- Wrap `auth.uid()` as `(select auth.uid())` in policies so it is evaluated once per statement.
- The service-role key exists only in the Worker. It never appears in `src/`, in a `VITE_` variable
  or in the repo.
- Client-side filters (`.eq("student_id", …)`) narrow results; they are never the security boundary.

## Shapes agreed in the design (`docs/overview.md`)

- `attempts` is append-only. Progress is derived from it; nothing stores mutable "current progress"
  on the client. Teacher dashboards read `progress_summaries`, filled nightly by a Cron Trigger.
- Content is stored language-neutral with a `*_translations` table keyed by locale, from the
  first migration.
- `entitlements` is keyed by user or class with a feature and a valid-until date.
- People: see `accounts-and-login.md`. A student is a `students` row created by the teacher, and
  an anonymous auth session becomes that student only through `claim_student()`. `profiles` holds
  adults only (`teacher`, `parent`), with `status`, `is_admin` and `school_id` changed only by
  `request_school`, `request_new_school`, `admin_approve_school_request`, `admin_set_teacher_status`
  and `admin_set_admin`.
- Student data (`attempts`, `progress_summaries`, `parent_links`) is keyed by `students.id` and
  policies compare it with `current_student_id()`, never with `auth.uid()`.
- `audit_log` records every change to who can reach children's data (accounts, approval, admin,
  schools, classes, students, codes). Triggers write it, so a new table of that kind gets a
  trigger and a branch in `write_audit_log()`, not a call from a screen. It is append-only for
  everyone and holds ids only: never a child's name, a code or free text.
- A function that must record something and report a failure returns the failure; it does not
  raise (a raise rolls the record back). `claim_student` is the example.

## Migrations

- One migration per change, created with `npx supabase migration new <name>`. Never edit a
  migration that is on `main` (CI refuses it): fix it with a new one.
- A schema change is proven in CI, on a throwaway database: every migration from scratch, then
  `supabase/tests/rls.sql`. Locally: `npx supabase start`, then `npm run check:rls`.
- **Staging's schema always equals `main`.** The `Staging` workflow applies migrations on merge.
  Never apply a branch's migration to staging by hand: every other branch's preview shares that
  database. Production gets a migration only after staging has it.
- **A migration must not break the code already deployed.** Add first (new table, new nullable
  column, new function); remove or rename in a later change, once nothing running reads the old
  thing. If a breaking change cannot be avoided, stop and ask the user.
- Staging never holds real children's data and is never filled from production. Use made-up names.
- A new function is callable by everyone until you revoke it: revoke from `public, anon` and
  grant to `authenticated` (and to `anon` only for the signed-out pickers).
- A column a client must not set gets a column-level grant, not a policy: a policy cannot compare
  old and new values.
- Update `src/data/types.ts`, both `DataStore` implementations and the glossaries in the same change.

## Before real student data

- Point-in-time recovery on (or the nightly `pg_dump` to R2 as the stopgap).
- Custom SMTP for auth email (Resend or Brevo). Never self-host transactional email.
