# Frontend glossary (`src/`)

One meaning per word. Use these names in code, comments and conversations. Backend terms
(tables, roles, policies) are in `worker/GLOSSARY.md`.

## Learning model

| Term | Meaning | In code |
| --- | --- | --- |
| **Unit** | One subject at one grade, with its own content and activities. First unit: Hebrew nouns, grade 4. | `UNIT_ID`, `src/units/<unit>/` |
| **Activity** | One playable task inside a unit: a quiz type or a game. | `ActivityDef`, `ACTIVITIES` |
| **Game** | An activity with arcade mechanics (balloons, rabbits, baskets, memory, boxes). | `game: true` |
| **Quiz** | An activity made of multiple-choice questions from a generator. | `Quiz`, `GENERATORS` |
| **Level** | Difficulty within a unit: 0 easy, 1 medium, 2 hard. | `level` |
| **Round** | One play-through of one activity at one level, start to result screen. | `round` |
| **Question** | One prompt with options, an answer and an explanation. | `Question` |
| **Topic** | The skill an answer exercises (identifying nouns, gender, number…). Tallied per answer. | `Topic`, `Tally` |
| **Attempt** | The saved record of one finished round. Append-only. | `Attempt` |
| **Score** | 0–100 for one attempt. | `score` |
| **Best** | The highest score for an activity at a level. | `Progress.best` |
| **Passed** | An activity whose best is at or above the pass mark (70). | `PASS`, `passedCount` |
| **Unlocked** | A level is open when 3 different activities are passed on the level below, or the class has unlock-all. | `NEED`, `isUnlocked` |
| **Blocked** | An activity already passed at an easier level, closed on this level to steer children to new ones. | `isBlocked` |
| **Stars** | 1, 2 or 3 for 3, 6 or 9 activities passed on a level. | `starsFor` |
| **Weak / strong topic** | Under 60% / at least 80% correct, with at least 3 answers. | `weakTopics`, `strongTopics` |
| **Progress** | Everything derived from a student's attempts. Never stored. | `Progress`, `buildProgress` |
| **Report** | Plain-text progress summary for sharing with a parent. | `reportText` |
| **Recommendation** | The suggested next step computed from progress. | `recommend` |

## People and classes

| Term | Meaning | In code |
| --- | --- | --- |
| **Student** | A child. Identified by a display name within a class; no email or password. | `role: "student"` |
| **Teacher** | An adult account that owns classes and sees their students' progress. | `role: "teacher"` |
| **Parent** | An adult linked to specific children. Modelled, not built yet. | `role: "parent"` |
| **Profile** | The app's record of a person. | `Profile` |
| **Class** | A group of students owned by one teacher. | `ClassRoom` |
| **Join code** | The 6-character code a student types to enter a class. Not a secret. | `joinCode` |
| **Enrolment** | A student's membership of a class. | `enrolments` |
| **Roster** | A class's students with their attempts, as the teacher sees them. | `RosterEntry` |
| **Unlock-all** | A teacher's switch that opens every level for a class. | `unlockAll` |
| **Session** | Who is signed in on this device, plus the student's class. | `Session` |

## Content and language

| Term | Meaning | In code |
| --- | --- | --- |
| **UI chrome** | App text that is not teaching: navigation, forms, dashboard. Translated per locale. | `t()`, `locales/` |
| **Teaching content** | Words, sentences, passages, explanations, activity instructions. Belongs to a unit, has its own language. | `c()`, `content/<unit>/` |
| **UI locale** | The language the interface is shown in. Sets `dir` on `<html>`. | `i18n.language` |
| **Content locale** | The language a unit's teaching content is written in. | `CONTENT_LOCALE` |
| **Pool** | A list of words an activity draws from at a level. | `NounPool` |
| **Distractor** | A wrong option or a non-noun word placed to test the child. | `NonNoun` |
| **Passage** | A short text in which the child marks the nouns. | `PASSAGES` |
| **Help** | The explanation for a topic, opened from any question. | `HelpModal`, `helpHtml` |
| **Lesson** | The page that shows every explanation in the unit. | `routes/Learn.tsx` |

## Technical

| Term | Meaning | In code |
| --- | --- | --- |
| **DataStore** | The single interface between screens and persistence. | `data/types.ts` |
| **Local mode / demo mode** | The DataStore backed by device storage, used when Supabase is not configured. | `createLocalStore` |
| **Supabase mode** | The DataStore backed by Supabase, on when `VITE_SUPABASE_URL` and key are set. | `createSupabaseStore` |
| **Shared data** | Same for every user, cacheable for a long time. | `staleTimes.shared` |
| **Per-user data** | Belongs to one person; memory only, short-lived. | `staleTimes.perUser` |
| **Entitlement** | The right to use a feature until a date. Everyone has everything today. | `hasAccess` |
| **App shell** | The static files that make the app load; the only thing the service worker caches. | `vite.config.ts` |
| **Drawing** | A decorative CSS figure that must not mirror in RTL (balloon, rabbit, box). | `theme.css` |
