// Fails when a pull request changes or removes a migration that is already on the base branch.
// An applied migration is history: fix it with a new migration. Usage: node scripts/check-migrations.mjs <base ref>
import { execFileSync } from "node:child_process";

const base = process.argv[2] ?? "origin/main";
const diff = execFileSync("git", ["diff", "--name-status", `${base}...HEAD`, "--", "supabase/migrations"], { encoding: "utf8" });
const changed = diff.split("\n").filter((line) => line && !line.startsWith("A\t"));
if (changed.length) {
  console.error(`Migrations already on ${base} were changed. Add a new migration instead:\n` + changed.map((l) => "  " + l).join("\n"));
  process.exit(1);
}
console.log(`Migration check passed (nothing already on ${base} was changed).`);
