# Domain docs

How the engineering skills should consume this repo's domain documentation when exploring the codebase.

## Before exploring, read these

- **`GLOSSARY-MAP.md`** at the repo root. It points at the two glossaries: `src/GLOSSARY.md`
  (frontend) and `worker/GLOSSARY.md` (backend). Read each one relevant to the topic.
- **`.claude/rules/`** and **`docs/overview.md`**: the non-negotiable decisions and the plan.
  They outrank any ADR.
- **`docs/adr/`**: read ADRs that touch the area you're about to work in.

If `docs/adr/` doesn't exist yet, **proceed silently**. Don't flag its absence; don't suggest
creating it upfront. The `/domain-modeling` skill (reached via `/grill-with-docs` and
`/improve-codebase-architecture`) creates ADRs lazily when decisions actually get resolved.

## File structure

```
/
├── GLOSSARY-MAP.md
├── docs/
│   ├── overview.md        ← the plan
│   └── adr/               ← decisions, created on demand
├── .claude/rules/         ← non-negotiable decisions
├── src/GLOSSARY.md        ← frontend context
└── worker/GLOSSARY.md     ← backend context (worker/ and supabase/)
```

New terms go in the glossary of the context they belong to, in that file's existing table format
(`Term | Meaning | In code`). Never create a root `GLOSSARY.md`.

## Use the glossary's vocabulary

When your output names a domain concept (in an issue title, a refactor proposal, a hypothesis, a
test name), use the term as defined in the glossaries. Don't drift to synonyms the glossary
explicitly avoids.

If the concept you need isn't in a glossary yet, that's a signal: either you're inventing language
the project doesn't use (reconsider) or there's a real gap (note it for `/domain-modeling`).

## Flag decision conflicts

If your output contradicts an ADR, a rule in `.claude/rules/` or `docs/overview.md`, surface it
explicitly rather than silently overriding:

> _Contradicts ADR-0007 (event-sourced orders), but worth reopening because…_
