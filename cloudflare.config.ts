import { defineConfig } from "cf/config";
import * as entrypoint from "./worker/index.ts" with { type: "cf-worker" };

// One Worker per environment. scripts/deploy.mjs sets DEPLOY_ENV; anything else is production.
const staging = process.env.DEPLOY_ENV === "staging";
const name = staging ? "exam-prep-app-staging" : "exam-prep-app";

export default defineConfig({
  worker: {
    name,
    // Pull request previews are versions of the staging Worker under their own URL
    // (scripts/deploy.mjs preview). Production has none: nothing unreviewed is served beside it.
    previewUrls: staging,
    compatibilityDate: "2026-12-01",
    compatibilityFlags: ["nodejs_compat"],
    entrypoint,
    assets: {
      // Built client is served as static assets; unknown paths fall back to index.html.
      notFoundHandling: "single-page-application",
      // Only /api reaches the Worker; everything else is served straight from assets.
      runWorkerFirst: ["/api/*"],
    },
    // Secrets the API will need once it talks to Supabase server-side. Declaring one makes it
    // required for `npm run dev`, so add each only together with the code that reads it:
    // env: { SUPABASE_URL: bindings.secret(), SUPABASE_SERVICE_ROLE_KEY: bindings.secret(), MEDIA: bindings.r2() },
    // Nightly progress aggregation: triggers: [triggers.scheduled({ schedule: "0 1 * * *" })],
  },
});
