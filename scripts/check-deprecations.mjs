// Keeps removals safe and makes sure they happen. Usage: node scripts/check-deprecations.mjs <base ref>
//
// Something is removed in three releases (README, "Removing a table, column or function"):
//   expand: add the new thing · stop using: the code stops reading the old thing and a migration
//   marks it `comment on … is 'deprecated YYYY-MM-DD: <why>'` · contract: a later migration drops it.
//
// 1. A new migration may drop a table, column or function only if a migration that is already on
//    production (origin/main) marked it deprecated. Production then runs code that no longer uses it.
// 2. Nothing stays deprecated longer than MAX_DAYS: every deprecated object in the database must be
//    dropped by then. Needs the local database (`npx supabase start`), like check:rls; DB_URL overrides it.
import { execFileSync, execSync, spawnSync } from "node:child_process";

const MAX_DAYS = 30;
const PRODUCTION = "origin/main";
const DIR = "supabase/migrations";
const base = process.argv[2] ?? "origin/staging";
const git = (...args) => execFileSync("git", args, { encoding: "utf8" });
const problems = [];

// Names are compared without schema, quotes or case: `public."Students"` and `students` match.
const clean = (name) => name.replace(/"/g, "").replace(/^public\./i, "").toLowerCase();
// Up to three parts: [schema.]table[.column].
const IDENT = String.raw`((?:"[^"]+"|[\w$]+)(?:\.(?:"[^"]+"|[\w$]+)){0,2})`;
const sqlWithoutComments = (sql) => sql.replace(/--[^\n]*/g, "").replace(/\/\*[\s\S]*?\*\//g, "");

/** Objects a piece of SQL drops, as "table x", "column x.y" and "function x". */
function droppedBy(sql) {
  const found = new Set();
  const text = sqlWithoutComments(sql);
  for (const m of text.matchAll(new RegExp(String.raw`\bdrop\s+table\s+(?:if\s+exists\s+)?${IDENT}`, "gi"))) found.add(`table ${clean(m[1])}`);
  for (const m of text.matchAll(new RegExp(String.raw`\bdrop\s+function\s+(?:if\s+exists\s+)?${IDENT}`, "gi"))) found.add(`function ${clean(m[1])}`);
  // `alter table t drop column a, drop column b`: every drop column in the statement belongs to t.
  for (const stmt of text.split(";")) {
    const table = new RegExp(String.raw`\balter\s+table\s+(?:if\s+exists\s+)?(?:only\s+)?${IDENT}`, "i").exec(stmt);
    if (!table) continue;
    for (const m of stmt.matchAll(new RegExp(String.raw`\bdrop\s+(?:column\s+)?(?:if\s+exists\s+)?${IDENT}`, "gi"))) {
      if (/^(constraint|default|not|identity|expression)$/i.test(m[1])) continue;
      found.add(`column ${clean(table[1])}.${clean(m[1])}`);
    }
  }
  return found;
}

/** Objects a piece of SQL marks deprecated with `comment on … is 'deprecated …'`. */
function deprecatedBy(sql) {
  const found = new Set();
  const re = new RegExp(String.raw`\bcomment\s+on\s+(table|column|function)\s+${IDENT}(?:\s*\([^)]*\))?\s+is\s+'deprecated\b`, "gi");
  for (const m of sqlWithoutComments(sql).matchAll(re)) found.add(`${m[1].toLowerCase()} ${clean(m[2])}`);
  return found;
}

// 1. Drops in this pull request need a deprecation that production already has.
const added = git("diff", "--name-only", "--diff-filter=A", `${base}...HEAD`, "--", DIR).split("\n").filter(Boolean);
const drops = new Map();
for (const file of added) for (const object of droppedBy(git("show", `HEAD:${file}`))) drops.set(object, file);
if (drops.size) {
  const released = new Set();
  for (const file of git("ls-tree", "--name-only", `${PRODUCTION}:${DIR}`).split("\n").filter((f) => f.endsWith(".sql"))) {
    for (const object of deprecatedBy(git("show", `${PRODUCTION}:${DIR}/${file}`))) released.add(object);
  }
  for (const [object, file] of drops) {
    if (!released.has(object)) {
      problems.push(
        `${file} drops ${object}, but no migration on production (${PRODUCTION}) marks it deprecated. ` +
          `First release a migration with \`comment on ${object.split(" ")[0]} … is 'deprecated YYYY-MM-DD: <why>'\` ` +
          `and code that no longer uses it; drop it in a later release.`,
      );
    }
  }
}

// 2. Deprecated objects still in the database, read from their comments.
let url = process.env.DB_URL;
if (!url) url = /^DB_URL="?([^"\n]+)"?$/m.exec(execSync("npx supabase status -o env", { encoding: "utf8" }))?.[1];
if (!url) {
  console.error("No database: run `npx supabase start` first, or set DB_URL.");
  process.exit(1);
}
const QUERY = `
  select 'table ' || c.relname, d.description
    from pg_description d join pg_class c on c.oid = d.objoid join pg_namespace n on n.oid = c.relnamespace
   where d.classoid = 'pg_class'::regclass and d.objsubid = 0 and n.nspname = 'public'
  union all
  select 'column ' || c.relname || '.' || a.attname, d.description
    from pg_description d join pg_class c on c.oid = d.objoid join pg_namespace n on n.oid = c.relnamespace
    join pg_attribute a on a.attrelid = c.oid and a.attnum = d.objsubid
   where d.classoid = 'pg_class'::regclass and d.objsubid > 0 and n.nspname = 'public'
  union all
  select 'function ' || p.proname, d.description
    from pg_description d join pg_proc p on p.oid = d.objoid join pg_namespace n on n.oid = p.pronamespace
   where d.classoid = 'pg_proc'::regclass and n.nspname = 'public'`;
const result = spawnSync("psql", [url, "-X", "-q", "-A", "-t", "-F", "\t", "-v", "ON_ERROR_STOP=1", "-c", QUERY], { encoding: "utf8" });
if (result.error || result.status !== 0) {
  console.error(`Could not read the database: ${result.error?.message ?? result.stderr.trim()}`);
  process.exit(1);
}
const today = new Date();
let deprecated = 0;
for (const line of result.stdout.split("\n").filter(Boolean)) {
  const [object, description] = line.split("\t");
  if (!/^deprecated\b/i.test(description)) continue;
  deprecated++;
  const date = /^deprecated (\d{4}-\d{2}-\d{2})\b/i.exec(description)?.[1];
  if (!date) {
    problems.push(`${object} is marked deprecated without a date. Use 'deprecated YYYY-MM-DD: <why>'.`);
    continue;
  }
  const days = Math.floor((today - new Date(`${date}T00:00:00Z`)) / 86_400_000);
  if (days > MAX_DAYS && !drops.has(object)) {
    problems.push(`${object} has been deprecated since ${date} (${days} days, limit ${MAX_DAYS}). Add a migration that drops it.`);
  }
}

if (problems.length) {
  console.error("Deprecation check failed:\n" + problems.map((p) => "  - " + p).join("\n"));
  process.exit(1);
}
console.log(`Deprecation check passed (${drops.size} drops, ${deprecated} deprecated objects in the database).`);
