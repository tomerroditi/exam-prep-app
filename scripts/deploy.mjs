// Build for one environment and deploy it: `npm run deploy:staging` or `npm run deploy:production`.
// Each environment has its own Supabase project (.env.<environment>) and its own Worker.
import { execSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";

const environment = process.argv[2];
if (!["staging", "production"].includes(environment)) {
  console.error("Usage: node scripts/deploy.mjs <staging|production>");
  process.exit(1);
}
const envFile = `.env.${environment}`;
if (!existsSync(envFile)) {
  // Without it Vite would fall back to .env.local and ship another environment's database.
  console.error(`${envFile} is missing. Create it from .env.example with the ${environment} project's values.`);
  process.exit(1);
}
const url = /^VITE_SUPABASE_URL=(.+)$/m.exec(readFileSync(envFile, "utf8"))?.[1]?.trim();
const run = (command) => execSync(command, { stdio: "inherit", env: { ...process.env, DEPLOY_ENV: environment } });

console.log(`\nDeploying ${environment} (database: ${url})\n`);
run("npm run check:env");
run("npm test");
run("npx tsc -b");
run(`npx vite build --mode ${environment}`);
run("npx cf deploy --prebuilt");
