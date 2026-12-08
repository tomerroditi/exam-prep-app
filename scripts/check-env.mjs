// Fails when a credential could reach the repo. Run by `npm run check:env` and in CI.
// See "Environment files and credentials" in src/CODING_STANDARDS.md and worker/CODING_STANDARDS.md.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const EXAMPLES = new Set([".env.example", ".dev.vars.example"]);
const tracked = execFileSync("git", ["ls-files"], { encoding: "utf8" }).split("\n").filter(Boolean);
const problems = [];

// 1. The only env files in git are the two examples.
for (const file of tracked) {
  const name = file.split("/").pop();
  if (/^(\.env|\.dev\.vars)/.test(name) && !EXAMPLES.has(file)) problems.push(`${file}: env file is tracked by git`);
}

// 2. Examples hold names and placeholders, never a value for anything secret-shaped.
for (const file of EXAMPLES) {
  for (const line of readFileSync(file, "utf8").split("\n")) {
    const match = /^([A-Z0-9_]+)=(.*)$/.exec(line.trim());
    if (match && /KEY|SECRET|TOKEN|PASSWORD/.test(match[1]) && match[2].trim() !== "") {
      problems.push(`${file}: ${match[1]} must be left empty in the example file`);
    }
  }
}

// 3. No tracked file contains something that looks like a real credential.
const PATTERNS = [
  [/sb_secret_[A-Za-z0-9_-]{8,}/, "Supabase secret key"],
  [/sb_publishable_[A-Za-z0-9_-]{8,}/, "Supabase publishable key (belongs in .env.local)"],
  [/eyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/, "JWT (API key or session token)"],
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, "private key"],
];
for (const file of tracked) {
  if (file === "package-lock.json" || /\.(woff2?|png|jpg|ico|svg)$/.test(file)) continue;
  const text = readFileSync(file, "utf8");
  for (const [pattern, label] of PATTERNS) if (pattern.test(text)) problems.push(`${file}: contains a ${label}`);
}

if (problems.length) {
  console.error("Credential check failed:\n" + problems.map((p) => "  - " + p).join("\n"));
  process.exit(1);
}
console.log(`Credential check passed (${tracked.length} tracked files).`);
