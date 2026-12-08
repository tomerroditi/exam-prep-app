# Supabase

Schema, Row Level Security policies and their tests. These come before any UI that uses them.

- `migrations/` — one SQL file per change. The first one creates identity, classes, content,
  attempts, entitlements and every policy. Applied to the hosted project (EU, Frankfurt).
- `tests/rls.sql` — the policy checks as one script. Paste it into the SQL editor; it acts as
  each role, reports every check in the error text, and rolls itself back. Run it after any
  policy change.
- `tests/rls_checklist.md` — what each role must and must not be able to do. Lines not yet
  covered by `rls.sql` (parent with a link, `unlock_all` by the owner) are still open.

## Working with it

This project does not need Docker: develop against a free hosted project used only for
development, and keep production in a second project.

```
npx supabase login
npx supabase link --project-ref <dev project ref>
npx supabase db push            # apply migrations
npx supabase migration new <name>
```

(`npx supabase start` runs the whole stack locally in Docker instead; it needs several GB of RAM.)

## Decided before the first migration, expensive to reverse

- **Region** of the hosted project. It cannot be changed later.
- **Schema shape**: profiles, classes, enrolments, parent links, units, questions, attempts,
  progress summaries.
- **Translations tables** for content, keyed by locale, from the start.
- **`entitlements`** keyed by user or class, with a feature and a valid-until date.
- **RLS on every table**, tested with real session tokens for student, teacher and parent.

## Project settings the migration cannot set

- Authentication → Sign In / Providers → enable anonymous sign-ins. Students cannot join without it.
- Authentication → Sign In / Providers → Email → "Confirm email". On: a teacher must click the
  emailed link before signing in (the app tells them). The built-in mail sender allows only a
  couple of emails an hour, so turn it off while developing or set up custom SMTP.
- Authentication → custom SMTP before the first real user.
- Database → point-in-time recovery before the first real class.
