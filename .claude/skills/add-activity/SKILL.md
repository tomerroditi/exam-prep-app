---
name: add-activity
description: Add a new practice activity or game to a unit. Use when asked to add, build or port a quiz type, game or exercise.
---

# Add an activity to a unit

An activity is one playable task inside a unit (a quiz round, a game). All paths below are for the
nouns unit; substitute the unit folder.

The screens around an activity (unit home, play frame, result, report, class progress, bonus
games) are the unit kit in `src/units/kit/`, shared by every unit. A unit describes itself to the
kit in `src/units/<unit>/kit.tsx` (`UnitKit`). Change the kit only for something every unit
should get; what is special about one unit stays in that unit.

1. **Content first.** Put word pools, sentences and instructions in `src/content/nouns/`. Add
   typed exports in `index.ts` and strings in `strings.he.json` under a key named after the
   activity. No teaching text in the component.
2. **Register it** in `src/units/nouns/config.ts`: add the id to `ActivityId` and an entry to
   `ACTIVITIES` (`scored`, `game`, `topic`, colors). Add `acts.<id>.n` and `acts.<id>.p` strings.
3. **Build the component** in `src/units/nouns/activities/<Name>.tsx` with the `ActivityProps`
   contract: it receives `level`, calls `onHelp(topic)` for the help button, and calls
   `onFinish({ correct, total, score?, topics, extra? })` exactly once.
   - Tally every answer with `record(tally.current, topic, ok)`.
   - Build the round once: `useState(() => …)`, never in render.
   - Use `useTimers()` for every timeout so nothing fires after the child leaves.
   - A multiple-choice activity only needs a generator in `generators.tsx` that returns the kit's
     `Question` shape; the kit's `Quiz` renders it. Give every question a `key` (the word or
     sentence asked about): mixed rounds and bonus games use it to avoid repeats.
   - A reading passage with slots and questions is the kit's `PassageRound`: the unit gives it
     the passage and says which topic each slot is tallied under. A memory game is the kit's
     `MemoryGame`: the unit gives it the pairs and how tries become a score.
   - An activity that should be saved but not count toward finishing a level is an extra game:
     `scored: true` in the unit's config, and left out of the rules' `scoredIds`.
   - When a child types an answer, check it in the component and save only right or wrong.
     Never put what a child typed in an attempt.
   - Tell the celebration layer about each answer: `const cheer = usePlayFx()` from
     `src/rewards/PlayFx.tsx`, then `cheer.right(tappedElement)` or `cheer.wrong()`. Do not add
     sounds, confetti or praise animations of your own.
4. **Mount it** in `src/units/nouns/kit.tsx` (`GAMES` map, or automatically if it is a generator).
5. **Three levels.** Every activity defines what easy, medium and hard mean.
6. **Check** against `.claude/rules/`: logical CSS properties, 44px touch targets, no hover, works
   with reduced motion, feedback that explains wrong answers.
7. **Verify in the browser**: play a full round at each level, confirm the result screen, the
   saved attempt, and that the teacher's class page shows it. Run `npm run build` and `npm test`.
8. Update `src/GLOSSARY.md` if the activity introduces a term.

## A whole new unit

Copy the shape of `src/units/connectives/` and `src/content/connectives/` (the smallest unit):

1. Content in `src/content/<unit>/`: the author's data verbatim in a `*.raw.ts` file, typed access
   in `index.ts` (with `UNIT_ID`, `CONTENT_LOCALE`, `CONTENT_DIR`), strings in `strings.he.json`
   read through `c()` in `strings.ts`. The kit reads `unit.*`, `acts.<id>.n|p`, `q.*`,
   `finish.*`, `report.*` and `topics.<topic>`. Register the namespace in `src/i18n.ts`.
2. `config.ts`, `rules.ts` (`ProgressRules`: pass mark, activities needed, star steps, whether a
   passed activity closes at the next level), `generators.tsx`, `activities/`, `pages/Learn.tsx`,
   `kit.tsx`, `unit.ts`, and the two thin pages that hand the kit to `KitPages` and
   `KitClassProgress`.
3. Add the unit to `src/units/registry.ts`, and its `units` row in a new migration (see the
   `change-schema` skill; `20261213110000_unit_connectives.sql` is the pattern).
4. Tests for the content's shape and the generators, next to the unit.
