// Build for one environment and deploy it: `npm run deploy:staging` or `npm run deploy:production`.
// Each environment has its own Supabase project (.env.<environment>) and its own Worker.
//
// `node scripts/deploy.mjs preview <alias> [--demo]` uploads a preview of the staging Worker
// instead: a new version under a stable preview URL (<alias>-<worker>.<subdomain>.workers.dev),
// without replacing what staging serves. It uses the staging database (.env.staging), or with
// --demo no database at all (device storage), for branches whose migrations staging has not run.
import { execSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";

const [environment, alias] = process.argv.slice(2);
const demo = process.argv.includes("--demo");
if (!["staging", "production", "preview"].includes(environment) || (environment === "preview" && !/^[a-z0-9-]+$/.test(alias ?? ""))) {
  console.error("Usage: node scripts/deploy.mjs <staging|production>\n       node scripts/deploy.mjs preview <alias> [--demo]");
  process.exit(1);
}
// A preview is a version of the staging Worker, built with staging's values.
const target = environment === "preview" ? "staging" : environment;
const envFile = `.env.${target}`;
const buildEnv = { ...process.env, DEPLOY_ENV: target };
let database;
if (demo) {
  // Variables already set win over every .env file, .env.local included: these force demo mode.
  Object.assign(buildEnv, { VITE_SUPABASE_URL: "", VITE_SUPABASE_ANON_KEY: "", VITE_TURNSTILE_SITE_KEY: "" });
  database = "none, demo mode";
} else {
  if (!existsSync(envFile)) {
    // Without it Vite would fall back to .env.local and ship another environment's database.
    console.error(`${envFile} is missing. Create it from .env.example with the ${target} project's values.`);
    process.exit(1);
  }
  database = /^VITE_SUPABASE_URL=(.+)$/m.exec(readFileSync(envFile, "utf8"))?.[1]?.trim();
}
const run = (command) => execSync(command, { stdio: "inherit", env: buildEnv });

console.log(`\nDeploying ${environment === "preview" ? `preview ${alias}` : environment} (database: ${database})\n`);
run("npm run check:env");
run("npm test");
run("npx tsc -b");
run(`npx vite build --mode ${target}`);
if (environment === "preview") {
  run(`npx cf workers versions create --prebuilt --preview-alias ${alias} --message "Preview ${alias}"`);
} else {
  run("npx cf deploy --prebuilt");
}
