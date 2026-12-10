// Runs supabase/tests/rls.sql against a database and fails unless every check passes.
// `npm run check:rls` uses the local database started by `npx supabase start`; set DB_URL to
// point it at another one. The script reports by raising, so success is read from its message.
import { execSync, spawnSync } from "node:child_process";
import { devNull } from "node:os";

let url = process.env.DB_URL;
if (!url) {
  const status = execSync("npx supabase status -o env", { encoding: "utf8" });
  url = /^DB_URL="?([^"\n]+)"?$/m.exec(status)?.[1];
}
if (!url) {
  console.error("No database: run `npx supabase start` first, or set DB_URL.");
  process.exit(1);
}

// Query results are discarded; the outcome arrives as the error the script raises at the end.
const result = spawnSync("psql", [url, "-X", "-q", "-o", devNull, "-f", "supabase/tests/rls.sql"], { encoding: "utf8" });
if (result.error) {
  console.error(`Could not run psql: ${result.error.message}`);
  process.exit(1);
}
const output = `${result.stdout}\n${result.stderr}`;
const passed = /ALL (\d+) CHECKS PASSED/.exec(output);
if (passed) {
  console.log(`Access-rule checks passed (${passed[1]} checks).`);
} else {
  // Fixture data only: the script creates its own users and rolls everything back.
  console.error("Access-rule checks failed:\n" + output.trim().split("\n").slice(-60).join("\n"));
  process.exit(1);
}
