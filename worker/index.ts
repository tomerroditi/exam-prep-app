import { Hono } from "hono";
import { hasAccess } from "./entitlements";

// Bindings and secrets available to the Worker. Keep in sync with wrangler.jsonc.
type Bindings = {
  // SUPABASE_URL: string;
  // SUPABASE_SERVICE_ROLE_KEY: string;
  // MEDIA: R2Bucket;
};

// The API carries only work that needs a secret (grading, admin, reports, signed media URLs).
// Everything else goes from the browser straight to Supabase, with RLS enforcing access.
const app = new Hono<{ Bindings: Bindings }>().basePath("/api");

app.get("/health", (c) => c.json({ ok: true }));

app.get("/access/:feature", async (c) => {
  // TODO: derive the user from the verified Supabase JWT instead of trusting input.
  const allowed = await hasAccess("anonymous", c.req.param("feature"));
  return c.json({ allowed });
});

export default app;
