# Supabase

Schema, Row Level Security policies and their tests. These come before any UI that uses them.

- `migrations/` — one SQL file per change, named with the version the hosted project recorded.
  1. `initial_schema`: identity, classes, content, attempts, entitlements and every policy.
  2. `login_redesign`: schools, students with personal codes, teacher approval, admins
     (see `.claude/rules/accounts-and-login.md`).
  3. `class_units_and_admin_lists`: units switched on per class; what an admin may see about a class.
  4. `class_sound`: a teacher can silence the rewards for a class.
  5. `class_bonus_games`: bonus games switched on per class.
  6. `unit_connectives`, `unit_persons`, `unit_referents`: one `units` row per new unit.
  7. `audit_log`: append-only record of who changed accounts, schools, classes and students.
- `tests/rls.sql` — the access-rule checks as one script. It acts as each role, rolls itself
  back, and its error text is `ALL <n> CHECKS PASSED` or the list of failures. CI runs it on
  every pull request; `npm run check:rls` runs it against the local database.
- `seeds/staging_mock.sql` — made-up data for staging: makes one signed-up teacher an approved
  admin and gives them a school, two grade-4 classes, students and three weeks of attempts. Run it
  by hand after a staging reset (`psql "$STAGING_DB_URL" -v admin_email=<email> -f
  supabase/seeds/staging_mock.sql`, or paste it into the SQL editor); it refuses a teacher who
  already has classes. Never on production. It is not `seed.sql`, so a local reset skips it.
- `config.toml` — settings of the local and CI database only.
- `tests/rls_checklist.md` — what each role must and must not be able to do, in words.

## Working with it

Screens and text can be developed against the staging project without Docker. A schema change
is developed on a local database, because staging's schema must always equal the `staging` branch:

```
npx supabase migration new <name>
npx supabase start              # local database in Docker, applies every migration
npx supabase db reset           # re-apply after editing your new migration
npm run check:rls               # the access-rule checks (needs psql)
npm run check:deprecations      # removals follow a released deprecation (needs psql)
```

CI does the same on every pull request; the branch's preview runs in demo mode, because its
migrations never run on staging before it merges. When the pull request merges into `staging`,
the `Staging` workflow runs `supabase db push` against the staging project, and the release into
`main` does the same for production. Nobody runs it by hand. Removing something takes three
releases: see "Removing a table, column or function" in the top-level README.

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

Authentication → Attack Protection (bot and abuse protection):

- **Captcha: Cloudflare Turnstile**, with the widget's secret key. Order matters: first deploy
  the site with `VITE_TURNSTILE_SITE_KEY` set (Supabase ignores the token while captcha is off),
  then turn captcha on here. Captcha on without the site key makes every anonymous, email sign-up
  and email sign-in request fail. Google sign-in is not affected. For staging the site key is
  the `VITE_TURNSTILE_SITE_KEY` variable of the `staging` GitHub environment.

Authentication → URL Configuration:

- **Site URL** and **Redirect URLs**: every origin the app runs on for this project
  (the deployed site, and on staging also `http://localhost:5173` and the preview URLs,
  `https://*-exam-prep-app-staging.<subdomain>.workers.dev/**`).

Before real users: custom SMTP, the Turnstile captcha above, and point-in-time recovery.

## The first admin

Sign up in the app as a teacher, then run once in the SQL editor:

```sql
update public.profiles set is_admin = true, status = 'approved' where email = '<your email>';
```

After that, admins approve teachers and grant admin from the app's admin screen.
