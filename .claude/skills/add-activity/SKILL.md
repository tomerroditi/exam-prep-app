---
name: add-activity
description: Add a new practice activity or game to a unit. Use when asked to add, build or port a quiz type, game or exercise.
---

# Add an activity to a unit

An activity is one playable task inside a unit (a quiz round, a game). All paths below are for the
nouns unit; substitute the unit folder.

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
   - A multiple-choice activity only needs a generator in `generators.tsx`; `Quiz` renders it.
   - Tell the celebration layer about each answer: `const cheer = usePlayFx()` from
     `src/rewards/PlayFx.tsx`, then `cheer.right(tappedElement)` or `cheer.wrong()`. Do not add
     sounds, confetti or praise animations of your own.
4. **Mount it** in `src/units/nouns/pages/Play.tsx` (`GAMES` map, or automatically if it is a generator).
5. **Three levels.** Every activity defines what easy, medium and hard mean.
6. **Check** against `.claude/rules/`: logical CSS properties, 44px touch targets, no hover, works
   with reduced motion, feedback that explains wrong answers.
7. **Verify in the browser**: play a full round at each level, confirm the result screen, the
   saved attempt, and that the teacher's class page shows it. Run `npm run build` and `npm test`.
8. Update `src/GLOSSARY.md` if the activity introduces a term.
