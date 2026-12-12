---
name: change-schema
description: Change the Postgres schema or an RLS policy. Use when asked to add a table or column, change who can see or write data, or add a database function.
---

# Change the schema or a policy

The schema and its policies are the most expensive things in this project to get wrong. Read
`.claude/rules/data-and-rls.md` first.

1. **State the access rule in words** before writing SQL: for each role (student, pending
   teacher, approved teacher, admin, parent, signed-out), what can it read and write, and what
   must it never see. `.claude/rules/accounts-and-login.md` says who each of them is.
2. **New migration**: `npx supabase migration new <name>`. Never edit a migration that is on
   `staging`, and keep its timestamp later than every migration there (CI checks both; if
   another branch's migration merged first, rename yours). Keep it compatible with the code
   already deployed: migrations only add. The branch's preview runs in demo mode until it merges.
3. In the same migration: create the table, `enable row level security`, add the policies, add
   indexes for the columns the policies and queries filter on.
4. Cross-table checks use the `SECURITY DEFINER` helpers (`is_teacher_of`, `is_parent_of`,
   `owns_class`, `is_enrolled_in`, `is_admin`, `is_approved_teacher`, `current_student_id`) or
   a new one written the same way (`set search_path = ''`). Revoke every new function from
   `public, anon` and grant it to the roles that need it.
5. Human-readable content gets a `*_translations` table keyed by locale, never a text column on
   the main table.
6. **Tests**: add allowed and refused cases to `supabase/tests/rls_checklist.md` and a check
   for each in `supabase/tests/rls.sql`. Run them on a throwaway database, never on staging:
   `npx supabase start`, then `npm run check:rls` (CI does the same on the pull request). A
   policy without a refused-case test is not done. Staging gets the migration when the pull
   request merges.
7. **Client**: update `src/data/types.ts`, then `localStore.ts` and `supabaseStore.ts` so both
   enforce the same rule, then the hooks in `src/app/session.tsx`.
8. Update `worker/GLOSSARY.md` (tables, roles, functions) and `src/GLOSSARY.md` (client terms).
9. **Removing something takes three releases** (README, "Removing a table, column or function"):
   when the code stops using a table, column or function, mark it in a migration,
   `comment on column t.c is 'deprecated YYYY-MM-DD: <why>'`. Drop it only after that migration
   is in production (`main`); `npm run check:deprecations` refuses an earlier drop and fails once
   something has been deprecated for 30 days. Did this change stop using anything? Mark it now.
10. If the change is hard to reverse (drops data, changes a key, loosens a policy), stop and ask
   the user before applying it to production.
