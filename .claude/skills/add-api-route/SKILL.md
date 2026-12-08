---
name: add-api-route
description: Add an endpoint to the Hono Worker. Use when asked for a server-side route, webhook, cron job, signed media URL or anything that needs a secret.
---

# Add an API route

1. **Does it need a secret?** If RLS can express the access rule, this is a direct Supabase query
   from the client, not a route. Routes are for: trusted grading, admin work, reports, signing R2
   URLs, provider webhooks, scheduled jobs.
2. Add the route under `/api` in `worker/` (one file per area once there is more than one).
3. **Authenticate**: verify the caller's Supabase JWT from the `Authorization` header and derive
   the user id from it. Never accept a user id from the request body or query.
4. **Authorize**: call `hasAccess(userId, feature)` for anything gated.
5. Declare any new secret or binding in `cloudflare.config.ts` and `Bindings`, add it to
   `.dev.vars.example`, and set it in production as a Worker secret. Run `npm run check:env` before committing.
6. Responses for per-user data send `Cache-Control: private, no-store`. Only shared content may
   use the Cache API.
7. No Node-only libraries. Check a new dependency runs on the Workers runtime before adding it.
8. Never log names, scores or tokens.
9. Update `worker/GLOSSARY.md`, run `npm run build`, and call the route locally through
   `npm run dev` to confirm it answers.
