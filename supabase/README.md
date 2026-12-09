# Supabase

Schema, Row Level Security policies and their tests. These come before any UI that uses them.

- `migrations/` — one SQL file per change, named with the version the hosted project recorded.
  1. `initial_schema`: identity, classes, content, attempts, entitlements and every policy.
  2. `login_redesign`: schools, students with personal codes, teacher approval, admins
     (see `.claude/rules/accounts-and-login.md`).
- `tests/rls.sql` — the access-rule checks as one script. Paste it into the SQL editor; it acts
  as each role, rolls itself back, and its error text is `ALL <n> CHECKS PASSED` or the list of
  failures. Run it after any policy change.
- `tests/rls_checklist.md` — what each role must and must not be able to do, in words.

## Working with it

This project does not need Docker: develop against the staging project, and keep production in
its own project.

```
npx supabase login
npx supabase link --project-ref <staging project ref>
npx supabase db push            # apply migrations
npx supabase migration new <name>
```

(`npx supabase start` runs the whole stack locally in Docker instead; it needs several GB of RAM.)

## Decided early, expensive to reverse

- **Region** of the hosted project. It cannot be changed later.
- **Schema shape**: schools, profiles (adults), classes, students, student sessions, parent
  links, units, questions, attempts, progress summaries.
- **Translations tables** for content, keyed by locale, from the start.
- **`entitlements`** keyed by user or class, with a feature and a valid-until date.
- **RLS on every table**, tested for student, teacher, admin, parent and signed-out.

## Project settings the migrations cannot set

Authentication → Sign In / Providers:

- **Anonymous sign-ins: on.** Students cannot sign in without it.
- **Google: on**, with the client id and secret of a Google Cloud OAuth client whose authorized
  redirect URI is `https://<project ref>.supabase.co/auth/v1/callback`. The app shows the Google
  button only when this is enabled.
- **Email → Confirm email.** On once custom SMTP is configured: a teacher must click the emailed
  link before signing in (the app tells them). The built-in mail sender allows only a couple of
  emails an hour, so it stays off while developing.

Authentication → URL Configuration:

- **Site URL** and **Redirect URLs**: every origin the app runs on for this project
  (the deployed site, and `http://localhost:5173` on staging).

Before real users: custom SMTP, captcha on anonymous sign-ins, and point-in-time recovery.

## The first admin

Sign up in the app as a teacher, then run once in the SQL editor:

```sql
update public.profiles set is_admin = true, status = 'approved' where email = '<your email>';
```

After that, admins approve teachers and grant admin from the app's admin screen.
