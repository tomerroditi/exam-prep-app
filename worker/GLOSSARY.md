# Backend glossary (`worker/` and `supabase/`)

One meaning per word. Learning-model and UI terms are in `src/GLOSSARY.md`; where a term exists on
both sides, the client name is given.

## Platform

| Term | Meaning |
| --- | --- |
| **Worker** | The Cloudflare Workers script in `worker/`. Serves `/api/*` and the static client. |
| **API** | The Hono routes under `/api`. Only work that needs a secret. |
| **Static assets** | The built client, served by Cloudflare without running the Worker. |
| **Binding** | A resource or secret the Worker receives at runtime (R2 bucket, secret). Declared in `cloudflare.config.ts`. |
| **Secret** | A binding whose value is never in the repo (service-role key, provider keys). |
| **Cron Trigger** | A scheduled invocation of the Worker. Used for nightly summaries and backups. |
| **R2** | Cloudflare object storage for worksheets, images and short clips. No egress charge. |
| **Signed URL** | A short-lived URL the Worker issues so the browser can fetch one R2 object directly. |
| **Cache API** | Cloudflare's edge cache. For shared content only. |
| **Supavisor pooler** | Supabase's connection pooler (port 6543) for direct Postgres connections from the Worker. |

## Identity and access

| Term | Meaning |
| --- | --- |
| **RLS** | Row Level Security: Postgres policies that decide which rows a session can read or write. The whole authorization model. |
| **Policy** | One RLS rule on one table for one action. |
| **Policy helper** | A `SECURITY DEFINER` SQL function a policy calls to look at another table (`is_teacher_of`, `is_parent_of`, `owns_class`, `is_enrolled_in`). |
| **Anon key** | Supabase's public client key. Safe in the browser; grants nothing RLS does not allow. |
| **Service-role key** | Supabase's admin key. Bypasses RLS. Worker only. |
| **Anonymous auth user** | A Supabase auth user with no email. How a student's device is identified. |
| **Role** | `student`, `teacher` or `parent`, stored on the profile. Not self-editable. |
| **`join_class`** | The database function that turns an anonymous auth user into a student enrolled in a class, given a join code and a name. The only way a student account is created. |
| **Entitlement** | A row granting a user or class a feature until a date. Read only through `hasAccess`. |

## Tables

| Table | Holds | Client name |
| --- | --- | --- |
| `profiles` | One row per person: role, display name, locale. | `Profile` |
| `classes` | A teacher's class, its join code and unlock-all switch. | `ClassRoom` |
| `enrolments` | Which student is in which class. | — |
| `parent_links` | Which parent may see which student. | — |
| `units` | A subject at a grade. | `UNIT_ID` |
| `unit_translations` | A unit's title and description per locale. | — |
| `questions` | Language-neutral structure of a question. | `Question` |
| `question_translations` | A question's prompt, options and explanation per locale. | — |
| `attempts` | One finished round. Append-only. | `Attempt` |
| `progress_summaries` | Nightly aggregate per student, unit, activity and level. | `Progress` (derived) |
| `entitlements` | Feature grants. | `hasAccess` |

## Operations

| Term | Meaning |
| --- | --- |
| **Migration** | One versioned SQL file in `supabase/migrations/`. Never edited after it is applied. |
| **Region** | Where the Supabase project is hosted. Cannot be changed; chosen for the market, not latency. |
| **PITR** | Point-in-time recovery. Bought before real classes use the product. |
| **Nightly dump** | `pg_dump` to R2 on a Cron Trigger, the stopgap until PITR. |
| **Spend cap** | Supabase's overage limit. Left on until egress is understood. |
| **Merchant of record** | A billing provider that handles VAT for us (Paddle). For later. |
