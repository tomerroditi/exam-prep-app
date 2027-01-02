# Exam-prep app: overview and decisions

The plan the app is built from: what it is, the stack and why, the decisions that are expensive
to reverse, the risks still open and what it costs. It started as the design doc of
8 December 2026 and is kept up to date here. Where a later decision replaced the original plan,
the text says so.

The rules that follow from this document are in `.claude/rules/`; how to run and deploy is in
the [README](../README.md); open work is in the GitHub issues.

## What the app is

A practice app for school children. Teaching material is organised as **subjects** (Hebrew) and
their **units** (nouns, connectives…); the first unit is Hebrew nouns for grade 4. A teacher
chooses which units each class sees. A student plays a unit's activities across its levels; the
teacher sees each student's progress and weak topics.

| Who | How they get in |
| --- | --- |
| Student | Picks school, grade and class, then types a personal code from the teacher |
| Teacher | Google sign-in, or email and password. An admin approves the account before it can do anything |
| Admin | A teacher with the admin flag. Approves teachers and adds schools in the control panel (including the ones teachers ask for), and can see each teacher's classes and the names of their students |

A student has no email and no password of their own. The full flow is in
`.claude/rules/accounts-and-login.md`.

*Changed since the design doc:* the doc assumed student, teacher and parent accounts with a
class join code. Students are now rows the teacher creates, with a personal code, inside a
school and a class. Parent accounts are not built.

## Pages

The app has two surfaces, and each is a set of pages with its own navigation.

| Surface | Pages |
| --- | --- |
| Student | Student home (my subjects and units) → a unit's own pages under `/unit/<unit id>`: unit home (levels and activities), lesson, play |
| Teacher | My classes → a class page with four tabs: Students (names, codes, slips), Progress (one unit at a time, with an Excel export built in the browser), Units (what the class sees, with a preview of each) and Bonus games (which extra games the class gets) |
| Admin | The control panel, for teachers who are admins: Teachers (a teacher → their classes → student names) and Schools |

A page address carries a unit, activity, class or teacher id. It never carries anything about a
child.

## Subjects, units and what a class sees

- A **subject** groups **units**. A unit is one sub-subject, written for a grade, with its own
  content, activities and pages. The catalogue is a registry in code (`src/units/registry.ts`),
  because a unit is code; the database stores only which units are on for a class
  (`docs/adr/0001`).
- A teacher switches units on and off per class. A new class starts with every unit of its grade
  on, and a teacher may switch on a unit written for another grade.
- A student sees a subject when at least one of its units is on for their class.
- Unlock-all, the switch that opens every level, is per class and unit.
- Units written so far: Hebrew nouns, Hebrew connectives (מילות קישור), persons, tenses and the
  imperative (גופים, זמנים וציווי), referents (מאזכרים), building 4 (בניין 4: היכרות עם יורם
  טהרלב), building 5 (בניין 5: מטיילים עם יורם טהרלב), the Hanukkah building (בניין חנוכה —
  יחידת חגים) and nineteen more holiday buildings. The last six were standalone pages by the same author. A port is a real unit: typed content kept verbatim, activities that save
  attempts and tally topics, no third-party requests.
- A unit may be a **building**: its levels are floors with names of their own ("קומה 2"), each
  floor has its own tasks, and one gate task per floor opens the next (a pass quiz at 85, a
  "finished" button, a full journal). Its home is a map of the floors. A building offers no
  bonus games: a floor is not a difficulty level. Buildings have a subject of their own,
  "קומות", next to Hebrew on the student's home. Building 5 is as on the author's site, with its
  credits and her design spec (Varela Round, pastel concept cards, verse and chorus cards, no
  "floor up" buttons, videos as big buttons that open youtube-nocookie.com in a new window rather
  than embedded): her presentation as an in-app slideshow, her printables (worksheet, travel journal)
  and the timeline activity and sheet credited to Lior Shaham. Her lesson video plays in the page
  (`VideoCard`; see "Content and media"). The printables and pictures ship with the unit's
  pages for now (`src/content/building5/media/`) and move to R2 once media is served from there.
  Floor 3 also has her text on the Israel Trail with two sheets of questions, checked on the screen by
  her rubrics. One sheet is adapted for children in the inclusion programme: a child's screen calls
  them sheet A and sheet B, the child opens the one the teacher told them, and the saved attempt does
  not say which it was. The printed sheets are open to everyone; the answer keys show in the
  teacher's preview only. The travel journal can be sent to the teacher: a button opens the device's
  own share sheet with the text (or copies it), the child picks the app, and the app itself neither
  sends nor saves what was written. The group task works the same way; one child writes for the
  group, and each member marks "I did it" from their own sign-in. Children are not offered a list of
  classmates to mark for: a child can read and write only their own record.
  Building 4 follows the same template (`src/units/kit/building/`): its referents game is the
  referents unit, Lior Shaham's three printables (the "about me" card, the song's task cards, the
  bird research sheets) ship with it and carry her credit, and its two lesson videos play in
  the page like building 5's. The author's optional photo of the story is left out: nothing on a
  child's page takes pictures.
  The Hanukkah building is on the same template. Its practice sits on the floor pages as on her
  site (worksheets, multiple-choice questions on the four texts, a "pick two", order games), and
  each check saves an attempt with its topics without leaving the page (`kit/building/Practice.tsx`).
  Its texts (a comic with her four pictures, a notice, an article, a story) are all hers.
  Unlike her spec's "nothing is saved", the author chose to keep scores: each attempt saves its
  score for the teacher's progress page, while text a child types and group names stay unsaved.
  The holidays of the school year (חגים ומועדים) are a subject of their own, next to "קומות":
  the Hanukkah building and nineteen more, one per holiday, in the order of her site (Hebrew
  language day through Ben-Gurion day). She wrote the nineteen on one template, so they are data
  (`src/content/holidays/<holiday>/`, generated verbatim from her site's source) shown by one
  renderer (`src/units/kit/holiday/`), with one page module each so a child downloads only the
  holiday they open. Her family-day story order game showed only half of its six steps on her
  site (`(i*2+1)%n` repeats when n is even); it uses the seeded mix of her later holiday pages.
  The Tnufa exam bank (מאגר מבחני תנופה) is a subject of its own: one unit with her twelve
  practice exams for the national Tnufa reading test, a 90-minute simulation, a language section
  per exam, a text booklet per exam and a four-week plan, all hers (`src/content/tnufa/`, generated
  from her site's source). One renderer (`src/units/tnufa/`) shows every exam. Each exam, language
  section and the simulation saves an attempt; the bank is finished when all twelve exams pass at
  85. Open answers are checked in the browser for her key points and never saved. Her answer keys
  and answer sheets show only in the teacher's preview. On her site the right option was almost
  always the first, so options show in a fixed mixed order; markers in the texts are not kept
  after leaving the page. Two fixes to her data, approved by her and documented in `src/content/tnufa/index.ts`.
- A unit may have one level. It then has no level picker: its home shows how many of its
  activities are passed, and finishing it means passing the activities its rules count. Scored
  activities the rules do not count are extra games: saved and shown to the teacher, under
  their own heading.
- The screens most units share (unit home, play and result, class progress, bonus games)
  are written once, in the unit kit (`src/units/kit/`). A unit brings its content, its
  activities and its rules: the pass mark, how many activities open a level, and the star steps.

## Roadmap

Decided on 12 December 2026, in this order. Each step is one pull request.

1. **App shell, units per class, control panel.** Built.
2. **Celebration, sound and the mascot.** Built. A right answer gets a burst of stars, a short sound and
   a streak counter with bigger bursts at 3, 5 and 8 in a row; a wrong answer gets a gentle
   wobble, a soft sound and the explanation, with no lives and no penalties. The result screen
   counts the score up, drops confetti on a pass and marks a new personal best; opening a level or
   completing a unit gets a full-screen moment. Long-term rewards are a sticker album and a
   progress path on the student home, both derived from attempts (`docs/adr/0003`). Sound is on
   by default with a mute button remembered on the device, generated in the browser; a teacher
   can silence a whole class, and those students get no mute button. The mascot is the star from
   the logo, named כוכבי: student pages only, five moods (idle, happy, cheering, thinking,
   encouraging), short speech bubbles. All of it is CSS animation that still works with reduced
   motion and on old Android phones.
3. **Bonus games and teacher preview.** Built. Three game shells that work in every unit by
   asking the unit's own questions: rocket, tower and treasure. Off by default, switched on per
   class and game on the class's Bonus games tab; saved and tallied like any activity, but they
   do not open levels (`docs/adr/0004`). A teacher can open any unit in preview, from the Units
   tab or from a game's "Try it" button: every level and every bonus game is open, and nothing
   is saved.
4. **Connectives** (מילות קישור). Built. Three levels, five scored activities (four question
   kinds and a reading passage) and a dictionary. Topics are the groups of connectives (time,
   cause, result…), so the report names groups, where the original page named single words:
   nothing new is stored about a child. This step also moved the nouns unit's shared screens
   into the unit kit.
5. **Persons, tenses and the imperative** (גופים, זמנים וציווי). Built. Three levels, six scored
   activities (five question kinds and a reading passage) and a lesson with a conjugation table
   for eight verbs. The verb forms are computed from each verb's root, as on the original page.
   The reading activity became part of the unit kit, shared with the connectives unit.
6. **Referents** (מאזכרים). Built. One level: the three parts of the worksheet finish the unit,
   and eight games are extra. Four activities are the unit's own (marking the referents in a
   sentence, writing a word in two words, the bees passage, pressing the word a referent means);
   the memory game moved into the unit kit, shared with the nouns unit. In part B a child types
   an answer: it is checked in the browser and never saved, only right or wrong is. The page's
   code also held free-writing tasks ("write a sentence of your own") that its menu no longer
   reached; they are not ported, and the app does not save text a child writes.
7. **The author's new versions** of persons, connectives and referents (December 2026). Each now
   has three levels, her lesson, her question kinds and her five games (the monster fight,
   fishing, the spaceship race, the wheel and the escape room, shared in `src/units/kit/arcade/`).
   Her generators run as she wrote them (`*.raw.ts`) and `fromAuthor` hands their questions to
   the kit. A task passed at an easier level is greyed at the harder ones, as on her pages.
   Referents replaced its one-level worksheet with these; attempts of its old activities stay
   in the database but no longer show. Left out, as with the earlier ports: her name-and-class
   sign-in, her saving on the device, the results form and the WhatsApp report (the class's
   progress page replaces them), Google Fonts, and the avatar collection (new stored state about
   a child).
8. **Roots and word families** (שורשים ומשפחות מילים). Built. Three levels and seventeen scored
   tasks: her lesson, her question kinds, the five shared games, and four games of her own (the
   root miners, the family tower, the hidden family, a passage with gaps) with the memory game.
   Most tasks open with her "how to play" screen. Left out as before: her sign-in, saving, results
   form, WhatsApp report and avatars.
9. **Homographs and homophones** (מילים הומוגרפיות והומופוניות). Built. Three levels and fifteen
   scored tasks in her three parts (homographs, homophones, both together), each part opening
   with its own lesson: her question kinds, the five shared games (the wheel twice), and two
   games of her own (the doors and the mailboxes) with the memory game. Left out as before: her
   sign-in, saving, results form, WhatsApp report, avatars and Google Fonts.
10. **The number name** (שם המספר). Built. Three levels and thirteen scored tasks: her lesson,
    her question kinds (counting a picture, the animals' queue, a sentence to complete, masculine
    or feminine, what a number is for), the five shared games, her number trains and the memory
    game. Left out as before.
11. **Punctuation** (סימני פיסוק). Built. Three levels and fourteen scored tasks: her lesson,
    her three games (the voice director, sewing commas, storm in a paragraph), the five shared
    games, the memory game, her question kinds (the missing sign, who said what, a small sign
    with a big difference, which sign is needed) and reading with a sign picker. Left out as before.
12. **Masculine and feminine, singular and plural** (זכר ונקבה, יחיד ורבים). Built. Three levels
    and eleven scored tasks: her lesson, her two games (the kingdoms' gate, the word basket), the
    five shared games, the memory game (singular and plural), her question kinds (complete the
    sentence, the agreement detective) and reading. Left out as before.
13. **Adjectives** (שם תואר). Built. Three levels and twelve scored tasks: her lesson, her three
    games (the detective's flashlight, two doors, the basket of descriptions), the five shared
    games, the memory game (opposites), her question kinds (complete the sentence, the whole
    phrase) and reading. Left out as before, and her script that bolds "זכר" and "נקבה" on the page.
14. **Synonyms and opposites** (מילים נרדפות והפכים). Built. Three levels and twelve scored tasks:
    her lesson, her six games (two doors, the detective's flashlight, the word basket, the jumping
    frog, the matching threads, pop the balloon), the monster and the escape room, the memory game,
    her question kinds (what the word means, which synonym fits) and reading. Left out as before,
    and her script that bolds "נרדפת" and "הפך" on the page.
15. **Fact and opinion** (עובדה ודעה). Built. Three levels and thirteen scored tasks: her lesson,
    her four everyday-life games (the newspaper editors, the class group chat, the supermarket, the
    class assembly), the detective's flashlight, the word basket, the monster and the escape room,
    the memory game (a fact and an opinion on one subject), her question kinds (fact or opinion,
    words that give it away, a reasoned opinion) and reading. Left out as before, and her script
    that bolds "עובדה", "דעה", "הכללה" and "נימוק" on the page. Her code's frog, threads, balloons,
    train, darts, tower and bubbles are not in her task list, so they are not in the unit.
16. **Expressions, idioms and proverbs** (ביטויים, ניבים ופתגמים). Built. Three levels and thirteen
    scored tasks: her lesson, the two doors (literal or figurative), the word basket, the frog, the
    threads (expressions, then proverbs), the balloons (the missing word), the monster, the escape
    room, the memory game, her question kinds (expression, proverb or plain phrase; what an
    expression means; the missing word; which proverb fits) and reading. Left out as before, and
    her script that bolds "ביטוי", "ניב", "פתגם", "מילולית" and "מושאלת" on the page.

## Architecture

Three request paths. Two of them skip the API.

1. **Data:** browser → Supabase (Postgres over REST) with the user's session. Row Level Security
   in the database decides what comes back.
2. **Media:** browser → Cloudflare R2 by signed URL. It never passes through metered bandwidth.
3. **Secrets:** browser → `/api/*` on the Worker, only for work that must not run in the browser.

## The stack

A React single-page app built with Vite, a small Hono API on Cloudflare Workers, and Supabase
for data and identity.

| Layer | Choice | Responsible for |
| --- | --- | --- |
| Client | React + Vite, served as static assets; React Router | All screens; no server rendering |
| API | Hono on Cloudflare Workers | Only what needs a secret: grading, admin, reports |
| Database | Supabase Postgres | Schools, classes, students, questions, answer history, progress |
| Identity | Supabase Auth | Teacher and admin accounts; anonymous sessions that a personal code turns into a student |
| Authorization | Postgres Row Level Security | Who can see whose progress, and which units a class has |
| Media | Cloudflare R2, via Worker binding | Worksheets, images, short clips |
| Live updates | Supabase Realtime | Teacher dashboards during a live session |
| Caching | TanStack Query, plus the Cloudflare Cache API | Perceived speed and keeping load off the database |
| Interface languages | i18next, Hebrew and English | Right-to-left and left-to-right from the start |
| Bot protection | Cloudflare Turnstile on the sign-in forms | Slowing automated sign-ups and code guessing |

Not built yet: R2 media, Realtime, the nightly summary job, server-side API routes.

## Why this stack

The app sits behind a login and serves media-heavy content. That makes outgoing bandwidth the
dominant cost and search-engine visibility irrelevant. Every choice follows from that.

- **No server rendering.** Server rendering buys search visibility and first paint on public
  pages, which this product does not have. A static client has no server runtime for a platform
  to be incompatible with.
- **Vite rather than Next.js.** Next.js on Cloudflare runs through an emulation layer that is
  itself a Vite plugin and is in beta. Using Vite directly removes that layer and the features
  it exists to provide, none of which this app uses.
- **Hono rather than framework route handlers.** Hono is written for the Workers runtime, not
  adapted to it.
- **Supabase over a document store.** Progress tracking is relational and reporting-heavy:
  averages per topic, per class, over time. Row Level Security also expresses this product's
  access rules almost exactly: a teacher sees one class, a student sees themselves.
- **Row Level Security keeps the API small.** The browser queries Postgres directly and the
  database enforces access. The Worker is left with the few operations that need a secret.
- **Cloudflare over Vercel.** Vercel meters bandwidth, and every worksheet and video is
  bandwidth. R2 charges nothing for it, turning the largest variable cost into a fixed one.
- **The trade-off accepted.** Coding agents have seen far more Next.js than Hono, and the router
  had to be chosen and wired by hand. That cost was paid once at setup.

## Languages and direction

Hebrew and English ship first. That covers both text directions, so the hard parts are exercised
from the start. Arabic, Russian and French follow as data, not as engineering.

- **Never write `left` or `right` in CSS.** Logical properties only (`margin-inline-start`,
  `padding-inline-end`, `text-align: start`). `dir` is set on the `html` element from the active
  locale and the layout mirrors by itself.
- **Mixed-direction text needs explicit handling.** Latin characters inside Hebrew sentences
  (formulas, units) render wrongly without it. Use `dir="auto"` on authored text and wrap
  opposite-direction runs in `bdi`. A Hebrew question containing `x² + 3x = 12` is the test case.
- **Interface strings and content are different problems.** Interface strings are JSON files per
  locale in the repo. Question text, answers and explanations go in translations tables keyed by
  locale. That is schema, so it was decided at the first migration.
- **Plural-aware keys from the start.** Russian has three plural forms and Arabic six.

## Client and devices

One responsive codebase for phone and desktop, installable to the home screen.

- **Performance matters more than usual.** The users are children, many on older Android phones.
  No hover-dependent interactions; touch targets at least 44px.
- **Installable from day one** through `vite-plugin-pwa`.
- **iPhones do not prompt to install.** The app needs its own hint: a real button on Android and
  a one-time illustrated hint on iOS Safari. The iOS hint is not built yet.
- **Service worker discipline.** It caches the app shell and static files only, never Supabase
  responses: a days-old progress score is worse than a spinner, and cached signed-in responses
  leak data on a shared device. A visible "new version" prompt stops month-old builds: an
  open tab checks hourly, and the new build waits for a tap on Reload so a deploy never cuts a
  round short. The footer shows the build label for bug reports.
- **Installable is not offline.** Answering questions offline is a sync problem and belongs much
  later, if at all. Offline today means the shell loads and says so.

## Caching

What is cached is decided by who owns the data.

- **Shared content is cached hard.** Question banks, subject trees and explanations are the same
  for every student and change rarely.
- **Per-user data is cached briefly and only in memory.** Progress, attempts and rosters live in
  the query cache for the session and never reach the edge cache or the service worker.
- **Pre-aggregate rather than cache harder.** Teacher dashboards read nightly progress summaries
  instead of scanning raw attempts.
- **Invalidate on write, and through Realtime** for teacher dashboards during a live session.

## Content and media

Video is hosted on YouTube and embedded through `youtube-nocookie.com`, never `youtube.com`: the
standard embed sets tracking cookies, which is a problem on a service for children. Everything
else lives in R2.

School networks often block YouTube. If it is blocked where it matters, the fallback is
Cloudflare Stream. Raw video files in R2 are not a substitute: without adaptive quality a slow
connection stalls.

The exception is the author's own short lesson videos (buildings 4 and 5: a few minutes each,
under about 5 MB at 720p). They ship with the unit as hashed assets, play in the page under her
title card and credit, and download only when a child taps play, so a child who does not watch
uses no data. They are not precached by the service worker. The repository is public, so a video
goes in only with the author's approval. Anything longer or heavier goes to YouTube or Stream.

## Children's data

The users are minors, so COPPA and GDPR-K are in scope. The app collects the minimum: a display
name, a class and a personal code. No child's name or score in a URL or a log, and nothing
per-user left on a shared device after sign-out. Pages a child sees make no third-party requests,
with one exception: the Cloudflare Turnstile captcha on the sign-in screen. Cloudflare already
serves the site, so it adds no new party, and it is given no name, code or id.
Details: `.claude/rules/children-and-privacy.md`.

A privacy policy (`/privacy`) and terms of use (`/terms`) exist in Hebrew and English, open to
everyone and linked from the footer of every screen. Google's sign-in consent screen links to
them. The text describes what the app actually stores, and it is a draft: it has not had a
legal review.

## Environments and delivery

*Changed since the design doc:* the doc planned no separate staging project. There are now two
Supabase projects, production and staging, both in Frankfurt, and one Worker for each.

- Feature branches go into `staging`, the default branch. A pull request is checked in CI:
  build, tests, and a throwaway database that gets every migration from scratch and then the
  access-rule checks. It also gets a preview URL: the staging database, or demo mode when the
  branch adds a migration, so branch migrations never run on the shared database. That is how
  UI changes are tried on a phone before they merge.
- A merge into `staging` applies new migrations to staging and deploys the staging site.
- A release is a pull request from `staging` into `main`. Merging it deploys production, only
  from `main` and only with migrations the staging deploy already ran. The schema is saved
  as a workflow artifact first; data backups are Supabase's, which is one more reason for the
  Pro plan before real users.
- Removals take three releases (add, stop using and mark deprecated, drop), enforced by CI.
- A release ships every change on `staging`, but production shows only the units the author
  has released: the list in `src/units/registry.ts` (`PRODUCTION_UNIT_IDS`), read when the
  production build runs. Staging shows every unit. The first release with the list (December
  2026) showed twelve Hebrew units; the Tnufa exam bank followed on 24 December and
  buildings 4 and 5 on 31 December. Idioms and the holidays stay on staging until she releases them. Their `units` rows reach production anyway, which is harmless:
  a unit that is not in the catalogue is never shown.
- Staging never holds real children's data and is never filled from production.

## Payments, later

Billing is out of scope, but its shape is in from the start: an `entitlements` table keyed by
user or class with a feature and a valid-until date, and one `hasAccess(user, feature)` function
that every gated path calls. It returns true for everyone today. Adding billing then means
writing rows from a provider webhook, not adding checks across the code.

When the time comes: Paddle acts as merchant of record and handles VAT across countries, which
matters when selling from Israel into Europe. Stripe costs less if tax is handled in-house.

## Supporting services

| Need | Choice | Cost | State |
| --- | --- | --- | --- |
| Transactional email | Resend or Brevo | Free tier | Not set up (issue #4) |
| Scheduled jobs | Cloudflare Cron Triggers | Free | Not built |
| Error tracking | Sentry, or GlitchTip self-hosted | Free tier | Not set up |
| Analytics | Cloudflare Web Analytics (cookieless) | Free | Not set up |
| CI | GitHub Actions | Free at this scale | Running |
| Captcha | Cloudflare Turnstile | Free | Built; on only where a site key is set and captcha is enabled in Supabase |

- **Email is the one that gets forgotten.** Supabase's built-in auth email is rate-limited and
  carries Supabase branding. A real mail sender is needed before the first real user; until then
  email confirmation for teachers stays off.
- **Never self-host transactional email.** Deliverability is the whole problem.
- **The nightly job earns its place early:** it turns answer history into progress summaries.

## Decisions that are expensive to reverse

- **Supabase region.** A project cannot be moved. Chosen: EU (Frankfurt). Children's data and
  school sales can bring data-residency rules, so this may need revisiting (see open risks).
- **Row Level Security.** Adding row-level access to an existing schema is the most painful
  refactor in this stack. The policies come before the screens, and they are tested in CI.
- **Schema shape.** Hosting can be ported; a schema with a year of data in it cannot.
- **Content translation.** Content is stored in translations tables from the first migration.
- **Backups.** Daily snapshots alone can lose up to 24 hours of answer history. Point-in-time
  recovery should be bought before the first real class, not after an incident.

## Open risks to verify

- [x] **Supabase client in the browser path.** Works: the app signs in and queries through
  Row Level Security on staging.
- [ ] **Supabase calls from the Worker.** Not exercised yet; no server-side route exists.
- [x] **Access-rule correctness.** Each role is tested against data it must not see, on every
  pull request. Keep those tests growing with every policy.
- [ ] **YouTube on school networks.** Test on a real school connection during the first pilot.
- [ ] **Mixed-direction rendering in real questions**, on both iOS and Android.
- [ ] **Avoid Node-only libraries** in the Worker (no Prisma; `supabase-js` or Drizzle).
- [ ] **Compliance for school sales.** Supabase Pro carries no SOC 2, ISO 27001, single sign-on
  or uptime commitment; those are on the Team plan. Find out what a school actually asks for
  (issue #9). In place: an append-only audit log of account, school, class and student changes,
  security headers (the content security policy is report-only until watched on staging),
  Dependabot, secret scanning, CodeQL, `SECURITY.md` and `/.well-known/security.txt`.
- [ ] **Israeli Ministry of Education requirements.** If local hosting or specific data handling
  is mandated, it overrides the region decision.
- [ ] **Google sign-in for teachers** is switched on in both Supabase projects. A full
  sign-in on the production site is still to be confirmed (issue #5).
- [ ] **Legal review of the privacy policy and terms.** They are drafts. Review them before real
  users, and keep them true whenever what the app stores changes.
- [ ] **Google's verification of the sign-in consent screen** (logo, privacy and terms links).
  Until Google verifies it, teachers may see an "unverified app" warning.
- [ ] **Captcha order of operations.** Captcha enabled in Supabase without the site key in the
  deployed site makes every code and email sign-in fail. Deploy the key first, then enable it.

## Costs

$0 while building, then $25 a month from the first real users. Cloudflare stays free at this
scale. Prices are as of December 2026; check the Supabase pricing page before relying on them.

| Stage | Cost | What it buys |
| --- | --- | --- |
| Building | $0 | Supabase free plan (two projects: production and staging) |
| First real users | $25/mo | Supabase Pro: daily backups, no pausing, 8 GB disk |
| Paying customers | $125/mo | Adds point-in-time recovery at $100/mo per 7 days |
| School contracts | $599/mo | Supabase Team: SOC 2, ISO 27001, single sign-on, support commitments |

- The free plan is enough for building but not for running the product: no backups, projects
  pause after a week without activity, and logs are kept one day. The pausing forces the move:
  the first time a demo is handed to a teacher, the project has to be awake.
- Until point-in-time recovery is bought, a nightly database dump to R2 is a reasonable
  stopgap. It is free, but up to 24 hours of answer history can still be lost.
- On Pro, leave the spend cap on until the bandwidth curve is understood.
- Self-hosting Supabase would remove most of this cost and is not recommended: taking on
  backups, upgrades and uptime for children's data to save about $125 a month is a bad trade.

## Sources

- [Supabase pricing](https://supabase.com/pricing)
- [Next.js on Cloudflare Workers](https://developers.cloudflare.com/workers/framework-guides/web-apps/nextjs/)
- [Cloudflare OpenNext adapter](https://developers.cloudflare.com/workers/framework-guides/web-apps/opennext/)
