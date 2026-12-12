// Checks a pull request's migrations against its base branch. Usage: node scripts/check-migrations.mjs <base ref>
// 1. A migration already on the base branch is history: it is never changed or removed. Fix it with a new one.
// 2. A new migration sorts after every migration on the base branch. `supabase db push` refuses a
//    migration older than one the database already ran, so an out-of-order file would break the
//    deploy after the merge. It happens when another branch's migration merged first: rename yours.
import { execFileSync } from "node:child_process";

const base = process.argv[2] ?? "origin/staging";
const git = (...args) => execFileSync("git", args, { encoding: "utf8" });
const DIR = "supabase/migrations";
const fileName = (path) => path.split("/").pop();

const diff = git("diff", "--name-status", `${base}...HEAD`, "--", DIR).split("\n").filter(Boolean);
const problems = [];

const changed = diff.filter((line) => !line.startsWith("A\t"));
if (changed.length) {
  problems.push(`Migrations already on ${base} were changed. Add a new migration instead:\n` + changed.map((l) => "  " + l).join("\n"));
}

const added = diff.filter((line) => line.startsWith("A\t")).map((line) => fileName(line.slice(2)));
const onBase = git("ls-tree", "--name-only", `${base}:${DIR}`).split("\n").filter((f) => f.endsWith(".sql"));
const newestOnBase = onBase.sort().at(-1);
const early = newestOnBase ? added.filter((f) => f <= newestOnBase) : [];
if (early.length) {
  problems.push(
    `New migrations must sort after ${newestOnBase}, the newest on ${base}. Rename them with a later timestamp ` +
      `(\`npx supabase migration new <name>\` makes one):\n` + early.map((f) => "  " + f).join("\n"),
  );
}

if (problems.length) {
  console.error(problems.join("\n\n"));
  process.exit(1);
}
console.log(`Migration check passed against ${base} (${added.length} new, none changed, all in order).`);
