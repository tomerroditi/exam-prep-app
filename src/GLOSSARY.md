# Frontend glossary (`src/`)

One meaning per word. Use these names in code, comments and conversations. Backend terms
(tables, roles, policies) are in `worker/GLOSSARY.md`.

## Learning model

| Term | Meaning | In code |
| --- | --- | --- |
| **Subject** | A school subject (Hebrew), or the learning buildings ("קומות"), which hold the buildings. Groups units; a student sees a subject when at least one of its units is on for their class. Its name is UI chrome. | `SubjectDef`, `SUBJECTS` |
| **Unit** | One sub-subject of a subject, written for a grade, with its own content, activities and pages. Units so far, all grade 4 Hebrew: nouns, connectives, persons, tenses and the imperative, referents, roots and word families, homographs and homophones, the number name, punctuation, masculine and feminine with singular and plural, adjectives, synonyms and opposites, building 4, building 5, the Hanukkah building and nineteen more holiday buildings. | `UnitDef`, `UNIT_ID`, `src/units/<unit>/` |
| **Unit registry** | The catalogue of subjects and units. Lives in code, because a unit is code. | `src/units/registry.ts` |
| **Released unit** | A unit the production site shows. Production shows only the units on the release list; staging shows every unit, so a unit is tried there first. | `PRODUCTION_UNIT_IDS`, `releasedOnly` |
| **Class unit** | A unit switched on for a class by its teacher. A new class starts with every unit of its grade on. | `ClassUnit`, `useClassUnits` |
| **Activity** | One playable task inside a unit: a quiz type or a game. | `ActivityDef`, `ACTIVITIES`, `KitActivity` |
| **Unit kit** | The screens most units share, written once: unit home, play frame and result, quiz, class progress, bonus games. A unit hands the kit its content, activities and rules. | `UnitKit`, `KitPages`, `src/units/kit/` |
| **Mixed round** | A round that takes the same number of questions from each of a unit's question kinds, never the same word or sentence twice. Used by bonus games and the surprise boxes. | `mixRound`, `UnitKit.mixedQuestions` |
| **Game** | An activity with arcade mechanics (balloons, rabbits, baskets, memory, boxes). | `game: true` |
| **Arcade games** | The author's five games, shared by the persons, connectives and referents units: the monster fight, fishing, the spaceship race, the wheel and the escape room. A unit hands them its own questions; the roots unit's wheel changes its roots by level, and the homonyms unit plays the wheel twice (how a homograph is read, what a homophone means). | `ArcadeGame`, `ArcadeConfig`, `src/units/kit/arcade/` |
| **Author question** | A question as the author's own generators build it (HTML body and explanation), turned into a kit question. | `RawQuestion`, `fromAuthor` |
| **Passage in turn** | Reading passages shown one after another, starting at a random one; kept in memory only. | `nextInTurn` |
| **Opening screen** | Before a task in the roots, homonyms, numbers, punctuation, gender, adjectives and synonyms units: how it is played and what to remember, as the author's page shows it. | `Intro`, `acts.<id>.how`, `acts.<id>.rule` |
| **Two-choice game** | The author's doors, mailboxes, number trains, voice director (three faces), kingdoms' gate, two doors and detective's flashlight: big choices, one right, and a prize for a right one. | `PickRound`, `PickStep`, `picks.*` |
| **Task list part** | A heading inside a unit's task list (homographs, homophones, both together), where the author splits her tasks into parts. | `KitActivity.section`, `sections.<id>` |
| **Lesson** | A unit's explanation page, not scored. A unit with more than one names each lesson as a task (`lesson: true`) and opens it with `?lesson=<id>`. | `KitActivity.lesson`, `UnitKit.Learn` |
| **Quiz** | An activity made of multiple-choice questions from a generator. | `Quiz`, `GENERATORS` |
| **Level** | Difficulty within a unit: 0 easy, 1 medium, 2 hard. | `level` |
| **Round** | One play-through of one activity at one level, start to result screen. | `round` |
| **Question** | One prompt with options, an answer and an explanation. | `Question` |
| **Topic** | The skill an answer exercises (identifying nouns, gender, number…). Tallied per answer. | `Topic`, `Tally` |
| **Unfinished attempt** | How far a child got in a long activity (a Tnufa exam) they started and left: only the number of questions answered. Shown to the teacher; counts for nothing. | `unfinishedOf`, `unfinishedId` |
| **Attempt** | The saved record of one finished round. Append-only. | `Attempt` |
| **Score** | 0–100 for one attempt. | `score` |
| **Best** | The highest score for an activity at a level. | `Progress.best` |
| **Passed** | An activity whose best is at or above the pass mark (70). | `PASS`, `passedCount` |
| **Unlocked** | A level is open when 3 different activities are passed on the level below, or the class has unlock-all for the unit. | `NEED`, `isUnlocked` |
| **Blocked** | An activity already passed at an easier level, closed on this level to steer children to new ones. A level's task list hides it; the all-levels view shows it greyed. | `isBlocked` |
| **All-levels view** | The unit home with "All levels" chosen (`?level=all`): every task, each with a button per level showing the best score there, locked or blocked. | `UnitHome`, `LevelChips` |
| **Stars** | 1, 2 or 3 for 3, 6 or 9 activities passed on a level. | `starsFor` |
| **Weak / strong topic** | Under 60% / at least 80% correct, with at least 3 answers. | `weakTopics`, `strongTopics` |
| **Progress** | Everything derived from a student's attempts. Never stored. | `Progress`, `buildProgress` |
| **Report** | One student's progress in a unit as plain text: what the teacher reads under Details on the Progress tab. A student has no report page: the teacher sees progress directly. | `reportText` |
| **Progress export** | The class's progress in one unit as an Excel file the teacher saves from the Progress tab: a summary tab (tasks passed and stars per level, average, weak and strong topics, last active, recommendation) and a tab of best scores per task and level. Built in the browser; nothing leaves the device. | `progressSheets`, `downloadXlsx` (`components/xlsx.ts`) |
| **Recommendation** | The suggested next step computed from progress. | `recommend` |

## People and classes

| Term | Meaning | In code |
| --- | --- | --- |
| **Student** | A child in a class, added by the teacher. Signs in with a personal code; no email or password. | `Student`, `role: "student"` |
| **Personal code** | The 6-character code a teacher gives one student. The student's only credential; works on any device. | `Student.code` |
| **Teacher** | An adult account (Google or email) that owns classes and sees their students' progress, once approved. | `role: "teacher"` |
| **Teacher status** | `pending` after sign-up, then `approved` or `rejected` by an admin. Only approved teachers can do anything. | `TeacherStatus` |
| **Admin** | A teacher account that approves teachers, adds schools and grants admin. Sees each teacher's classes and the names of the students in them; no codes, no progress. | `Profile.isAdmin` |
| **Control panel** | The admin's pages: teachers (with their classes and student names) and schools (with teachers' school requests). | `routes/admin/`, `/admin` |
| **Class overview** | What an admin knows about a class: its labels, its teacher and how many students it has. | `ClassOverview` |
| **School** | Where classes live. Added only by admins; its name is public. | `School` |
| **School request** | A teacher's ask for a school that is not on the list: a name and a city. An admin adds the school (or points the request at a listed one) or declines it. One per teacher, on their session while open or declined. | `SchoolRequest`, `Session.schoolRequest`, `SchoolRequestForm`, `routes/admin/SchoolRequests.tsx` |
| **Onboarding** | What a teacher sees until they have a school and are approved: the school picker (or a request for a school that is not listed), the setup checklist and what they will be able to do. | `routes/teacher/Onboarding.tsx` |
| **Setup checklist** | A teacher's steps from sign-up to a class that plays: school, approval, a class, students. Derived from the profile, the classes and the rosters; nothing is stored. Shown until a class has students. | `teacherSetup`, `SetupGuide` |
| **Parent** | An adult linked to specific children. Modelled, not built yet. | `role: "parent"` |
| **Profile** | Who is signed in. A teacher's own record; for a student, built from their student row. | `Profile` |
| **Class** | A grade and a class number in a school, owned by one teacher. Unique in the school. | `ClassRoom` |
| **Class option** | What the signed-out picker knows about a class: id, grade, number. | `ClassOption` |
| **Class label** | How a class is written: `ד׳ 3` in Hebrew, `4-3` in English. | `classLabel()` |
| **Code slip** | The printed card with a student's name, class and personal code. | `.slips` in `routes/teacher/ClassStudents.tsx` |
| **Test student** | A student the teacher made to try the site, known by the word "בדיקה" or "test" in the name. Listed first and highlighted in the teacher's tables; otherwise a student like any other. | `domain/testStudent.ts` |
| **Roster** | A class's students with their attempts, as the teacher sees them. | `RosterEntry` |
| **Roster selection** | The students a teacher has ticked on the Students page, to give new codes, print slips for or remove together. Screen state only; never saved. | `ClassStudents` `picked` |
| **Clean name** | A student's name as stored: list numbers, bullets, dots and spaces cut from both ends, inner spaces made single. Applied when students are added and renamed, so a pasted numbered list comes in clean. | `cleanStudentName` |
| **Name editor** | The Students page mode that turns every name into a text box and saves the changed ones in one go. | `renameStudents`, `StudentRename` |
| **Unlock-all** | A teacher's switch that opens every level of one unit for a class. | `ClassUnit.unlockAll` |
| **Class page** | A teacher's view of one class, in four tabs: Students (names, codes, slips), Progress (one unit at a time), Units (what the class sees) and Bonus games (which extra games the class gets). | `routes/teacher/ClassLayout.tsx` |
| **Bonus game** | A game shell (rocket, tower, treasure) that works in every unit by asking the unit's own questions. Off until the teacher switches it on for a class. Its rounds are saved and earn stickers, but never open a level (`docs/adr/0004`). | `games/registry.ts`, `BonusGameDef` |
| **Bonus round** | One round of a unit's own questions handed to a bonus game: the game owns the scene, the unit owns the question card, its explanation and its help. | `BonusRound`, `games/BonusPlay.tsx` |
| **Preview** | A teacher looking at a unit the way a class's students see it: every level and every bonus game open, nothing read from a student and nothing saved. | `PreviewProvider`, `usePreview`, `routes/teacher/UnitPreview.tsx` |
| **Class sound** | The teacher's switch for reward sounds and vibration in one class. Off: its students hear nothing and get no mute button. | `ClassRoom.soundOn`, `routes/teacher/ClassLayout.tsx` |
| **Sidebar** | The frame around every signed-in page: the links of the student's or the teacher's surface beside the page. Who is signed in and the way out sit at its foot. On a phone a bottom bar takes its place: the main places, and a ⋯ More button that opens a small sheet with who is signed in and the way out. | `AppShell`, `SideLink`, `routes/*/…Layout.tsx` |
| **Leave guard** | Asks before a round in progress is left by any way: a button, the sidebar or the browser's Back. | `useLeaveGuard` |
| **Student home** | The first page a student sees: their subjects and the units that are on for their class. | `routes/student/StudentHome.tsx` |
| **Session** | Who is signed in on this device, plus the student's class and the school. | `Session` |
| **Folder** | On the teacher's Units page: a subject, or a unit in it, that opens to what is inside. What is open is in the address. | `ClassUnits`, `UnitFolder` |
| **Shortcut** | A link from a unit's folder straight to one of its floors, games, tasks or exams. It opens in the preview. | `UnitDef.shortcuts`, `units/shortcuts.ts` |

## Rewards

A child is compared only with themself, and nothing is stored to reward them (`docs/adr/0003`).

| Term | Meaning | In code |
| --- | --- | --- |
| **Mascot** | The gold star from the logo, with a face, arms and purple shoes. Student pages only. Its name is one UI string (`mascot.name`); code says "mascot". | `rewards/Mascot.tsx` |
| **Mood** | How the mascot looks: idle, happy, cheering, thinking or encouraging. | `Mood` |
| **Burst** | The stars that fly from a right answer. | `PlayFxProvider`, `usePlayFx().right` |
| **Streak** | Right answers in a row inside one round. It grows the burst at 3, 5 and 8, and a wrong answer resets it quietly. Never a daily streak. | `PlayFxProvider` |
| **Cue** | A reward sound, with a short vibration on phones. Made in the browser, played only when the class sound is on and the device is not muted. Going into a building or one of its floors plays the door cue. | `useRewards().cue`, `rewards/sound.ts` |
| **Mute** | The child's own sound button. A device preference, kept on the device like the UI language. | `RewardsProvider` |
| **Big moment** | The full-screen celebration when a level opens or a unit is finished. | `BigMoment` |
| **Personal best** | A round that beats the child's own earlier best score in the same task and level. | `Finished.newBest` |
| **Sticker** | A badge earned by what a child did in a unit, worked out from their attempts each time. | `domain/stickers.ts` |
| **Sticker album** | The page that shows every sticker of every unit that is on, earned or still to earn. | `routes/student/Stickers.tsx` |
| **Progress path** | The row of level stops on a unit's card on the student home: star, flag, lock, trophy. | `routes/student/UnitCard.tsx` |

## Content and language

| Term | Meaning | In code |
| --- | --- | --- |
| **UI chrome** | App text that is not teaching: navigation, forms, dashboard. Translated per locale. | `t()`, `locales/` |
| **Teaching content** | Words, sentences, passages, explanations, activity instructions. Belongs to a unit, has its own language. | `c()`, `content/<unit>/` |
| **UI locale** | The language the interface is shown in. Sets `dir` on `<html>`. | `i18n.language` |
| **Content locale** | The language a unit's teaching content is written in. | `CONTENT_LOCALE` |
| **Pool** | A list of words an activity draws from at a level. | `NounPool` |
| **Distractor** | A wrong option or a non-noun word placed to test the child. | `NonNoun` |
| **Passage** | A short text the child works on: marking the nouns in it (nouns), or choosing the connective for each slot and answering questions about it (connectives). | `PASSAGES`, `Passage`, `READ` |
| **Extra game** | A scored activity of a unit that its rules do not count toward finishing a level: saved, shown to the teacher, listed under its own heading. Not a bonus game, which is a shell shared by every unit. | `scored` and not in `scoredIds` |
| **One-level unit** | A unit without difficulty levels. Its home has no level picker, its album no level stickers, and it is finished when the activities its rules count are passed. | `levelCount: 1` |
| **Memory game** | Turn two cards over and find the pairs; fewer tries, higher score. A found pair plays a sound of its own (`"pair"`). Every Hebrew unit has one. | `MemoryGame` |
| **Referent** | A word that points back at something already said (מאזכר): a pronoun, a possessive ending, a demonstrative, a synonym, a number word. | `src/units/referents/` |
| **Building** | A unit whose levels are floors (קומות), each with its own steps and tasks; a floor opens when the one below it is finished. Buildings 4, 5, Hanukkah and the other holiday units so far. A building brings its content, floor pages and strings; the map, floor tabs, pass quiz, writing form, "I finished" button and widgets come from the shared building template, which follows the author's spec "מפרט בניין הקומות, תבנית לבניין חדש". | `src/units/kit/building/`, `BuildingDef`, `useBuilding`, `src/units/building5/` |
| **Lesson video** | The author's own short video on a floor, played in the page under her title card with her credit; it downloads only when the child taps play. | `VideoCard`, `REFERENTS_VIDEO`, `NOUNS_VIDEO` |
| **Floor** | One level of a building: lesson, practice and a gate. Shown as "קומה N", not easy, medium or hard. | `levelName`, `FLOORS` |
| **Gate** | The one task that finishes a floor and opens the next: a pass quiz (פיץ מעבר, 85 and up), the floor 2 "finished" button, or a full travel journal. | `FLOOR_GATES` |
| **Holiday unit** | A building for one holiday of the school year (חגים ומועדים, its own subject `holidays`), on the template the author used for all of them: four floors, the same gates, pages given as data (runs of her HTML between interactive blocks) and shown by one renderer. | `src/units/kit/holiday/`, `HolidayContent`, `Block`, `HOLIDAY_UNITS` |
| **Exam bank** | The Tnufa exam bank (מאגר מבחני תנופה, its own subject `tnufa`): twelve practice exams in the shape of the national reading test, each of four texts and 22 questions worth 100 points, passed at 85. | `src/units/tnufa/`, `Exam`, `EXAMS`, `examId` |
| **Language section** | The language questions (לשון) that go with one exam, by area (spelling, word structure, noun, verb, pronouns, vocabulary); saved as an attempt of their own, not counted for finishing the bank. | `lashonId`, `LashonItem`, `LASHON_AREAS` |
| **Simulation** | The bank's timed full exam (מבחן סימולציה), 90 minutes, saved as an attempt that does not count for finishing. | `SimPage`, `SIM`, `SIM_ID` |
| **Strategy** | A reading strategy the author tags each exam question with (מילות הוראה, גלוי וסמוי…); a question's answer is tallied under its strategy. | `STRATEGIES`, `StrategyBadge` |
| **Page practice** | Practice on a building's floor page (a worksheet, a few multiple-choice questions, a "pick two", an order game): each check saves an attempt of its task, with its topics, without the play screen. | `ChoiceSheet`, `PracticeMC`, `MultiSelect`, `OrderGame` |
| **Pass quiz** | A floor's pass test (פיץ מעבר): ten questions on one page, a second try for a wrong answer, 10 points each. | `PassQuiz`, `pass1`, `pass3` |
| **Reading sheet** | Questions on a text, answered on the screen and scored by the author's rubric: two tries each, then the answer shows. Building 5's trail text has two, sheet A (full) and sheet B (adapted); nothing saved says which one a child did. | `units/building5/sheet.ts`, `activities/Trail.tsx`, `TRAIL_SHEETS` |
| **Group task** | Building 5's floor 4 task for a group: roles, steps, a sentence for each **station** (a place on the group's map) and a self-assessment. Written on the screen, sent to the teacher by the group, never saved. Each member marks "I did it" from their own sign-in, which saves only that. | `units/building5/groupWork.ts`, `pages/GroupTask.tsx` |
| **Side text** | A text or song kept in sight above the questions while the child scrolls them. | `SideTexts` |
| **Part** | One of the three sections of the referents worksheet (א׳, ב׳, ג׳). Passing all three finishes the unit. | `PARTS` |
| **Passage round** | The reading activity units share: choose the word for each slot of a passage, answer questions about it, check everything at once. A unit may choose its own way to pick a slot (punctuation opens a sign picker). | `PassageRound`, `SlotChoice` |
| **Sewing commas** | Punctuation: tap the gaps between words to put back a sentence's commas, then check. | `Comma`, `COMMA_SENTENCES` |
| **Word basket** | Gender and number, adjectives (the basket of descriptions), synonyms and opposites, and fact and opinion: a paragraph's words fell into a basket; tap a square, then its word. Above the easy level two words in the basket are spare (in synonyms and in fact and opinion, each hole is `{word|spare}`). | `Basket`, `BASKET`, `basketSlots`, `basketBag` |
| **Detective's flashlight** | Adjectives, and synonyms and opposites: tap the adjective (or the synonym or opposite) among a sentence's words; a two-choice game with one choice per word. Fact and opinion: tap the opinion among a passage's three sentences. | `Spot`, `spotRound` |
| **Two doors** | Adjectives: a word goes through the door of the nouns or of the adjectives, for a key. Synonyms and opposites: a pair goes through the door of the synonyms or of the opposites. Idioms: a bold phrase goes through the door of its literal or its figurative meaning. | `Kind`, `kindRound` |
| **Jumping frog** | Synonyms and opposites: the frog jumps to the lily pad with the word asked for; a wrong pad sinks. Idioms: a meaning is shown, and each pad holds an expression. | `Frog`, `frogRound`, `PairQuestion`, `IdiomQuestion` |
| **Matching threads** | Synonyms and opposites: two boards of five pairs (opposites, then synonyms); tap a word, then its partner, and a thread joins them. A pair joined on the first try scores. Idioms: five expressions with their meanings, then four proverbs with their lessons. | `Match`, `matchBoards` |
| **Pop the balloon** | Synonyms and opposites: four balloons float up; pop the one with the word asked for before they fly off. With reduced motion they stand still. Idioms: the balloons hold the word missing from an expression. | `Balloon`, `balloonRound`, `holeText` |
| **Scene round** | Fact and opinion: the author's `sceneGame`, one question at a time inside a scene of its own, with points (10, or 15 from the third right answer in a row), a streak and a "did you know". | `SceneRound`, `SceneStep` |
| **Newspaper editors** | Fact and opinion: a sentence of a neighbourhood paper's article is printed on the news page (a fact) or in the opinion column (an opinion). | `News`, `newsRound` |
| **Class group chat** | Fact and opinion: a chat of the class and a question about it (who wrote a fact, an opinion, a generalization, a reasoned opinion); tap the message. | `Chat`, `chatRound` |
| **Supermarket** | Fact and opinion: a pack with three lines; find the fact, or the advert (the seller's opinion). | `Shop`, `shopRound` |
| **Class assembly** | Fact and opinion: three children give their opinion on a class question; pick the one whose reason is a fact that belongs to it. | `Asm`, `asmRound` |
| **Generalization** | A sentence about everyone or always (הכללה); one example that does not fit shows it is wrong. Tallied as `hk`. | `HK`, `hkQ` |
| **Reasoned opinion** | An opinion with a reason, best a fact that belongs to it (דעה מנומקת). Tallied as `arg`. | `ARG`, `argQ` |
| **Expression** | A fixed group of words whose meaning is not the meaning of each word (ביטוי; also called ניב, idiom). Tallied as `idi`. | `IDI`, `idiQ` |
| **Proverb** | A short sentence that stands alone and carries advice or a lesson (פתגם). Tallied as `prv`. | `PRV`, `prvQ` |
| **Literal or figurative** | Whether a phrase means exactly what it says (מילולית) or something else, like an expression (מושאלת). Tallied as `lit`. | `LIT`, `litQ` |
| **Kingdoms' gate** | Gender and number: a word at the gate goes into the kingdom of the masculine or of the feminine, for a crown. | `King`, `kingRound` |
| **Storm in a paragraph** | Punctuation: a paragraph's signs blew into a bag; tap a square, then its sign. At the hard level two signs in the bag are spare. | `Storm`, `STORM`, `stormSlots` |
| **Person** | Who does the action (גוף): first (the speaker, מדבר), second (the one spoken to, נוכח), third (the one spoken about, נסתר), each singular or plural. | `Pronoun`, `PRON`, `GUF`, `GTERM` |
| **Tense** | When the action happens: past, present, future. The imperative (ציווי) is taught beside them and has only second-person forms. | `Tense`, `T`, `VerbForms` |
| **Conjugation** | A verb's form for each person and tense (נטייה), computed from the verb's root. | `Verb`, `conjTableHtml` |
| **Eitan letters** | The four letters a future form starts with (אית"ן: א, י, ת, נ); the letter tells the person. A topic of its own. | topic `eitan` |
| **Connective** | A word that links sentences or ideas (מילת קישור). Some are written attached to the next word and shown with "...". | `Word`, `joins`, `shown` |
| **Group** | The kind of link a connective makes: time, cause, result, contrast, addition, explanation, example (קבוצה). It is the connectives unit's topic. | `Category`, `CATS`, `MAIN` |
| **Dictionary** | The connectives unit's lesson: every group with its question, its words and an example. | `units/connectives/pages/Learn.tsx` |
| **Help** | The explanation for a topic, opened from any question. A unit without explanations has no help buttons. | `KitHelp`, `UnitKit.helpHtml` |
| **Lesson** | The page that teaches the unit before practice: every explanation (nouns, persons), the dictionary (connectives). | `UnitKit.Learn`, `units/<unit>/pages/Learn.tsx` |
| **Unit pages** | A unit's own screens (unit home, lesson, play), mounted under `/unit/<unit id>` and loaded on demand. | `UnitDef.Pages`, `units/<unit>/pages/` |

## Technical

| Term | Meaning | In code |
| --- | --- | --- |
| **DataStore** | The single interface between screens and persistence. | `data/types.ts` |
| **Local mode / demo mode** | The DataStore backed by device storage, used when Supabase is not configured. Starts with a demo school; the first teacher account is an approved admin. | `createLocalStore` |
| **Captcha** | The Cloudflare Turnstile check on the sign-in and sign-up forms; Supabase asks for a token on every one. Only teacher sign-up shows the box; sign-in runs the check hidden on submit, and the box appears only if Cloudflare needs a tick. A token is good for one attempt. On only when a site key is set. | `components/Captcha.tsx`, `captchaSiteKey`, `CaptchaSource` |
| **Captcha source** | What a form hands the `DataStore` instead of a token: the store calls it only when its auth call needs a token (a student retrying on the same session needs none). | `CaptchaSource` |
| **Supabase mode** | The DataStore backed by Supabase, on when `VITE_SUPABASE_URL` and key are set. | `createSupabaseStore` |
| **Shared data** | Same for every user, cacheable for a long time. | `staleTimes.shared` |
| **Per-user data** | Belongs to one person; memory only, short-lived. | `staleTimes.perUser` |
| **Entitlement** | The right to use a feature until a date. Everyone has everything today. | `hasAccess` |
| **App shell** | The static files that make the app load; the only thing the service worker caches. | `vite.config.ts` |
| **Update banner** | "A new version is available" with a Reload button, shown once a new build has downloaded. The new build waits for the tap. | `components/UpdateBanner.tsx` |
| **Build label** | Short commit and build date of the running build, shown in the footer for bug reports. | `__APP_BUILD__` |
| **Balloon** | A hot-air balloon with an icon badge: a subject on the student home, a unit over its cloud, or a class on the teacher's first page. | `art/Balloon.tsx` |
| **Book building** | The one drawing every building shares: four stacked books under an open-book roof. Outside, its doors open; inside, each floor is one of the books. | `art/BookBuilding.tsx`, `BuildingHome` |
| **Drawing** | A decorative CSS figure that must not mirror in RTL (balloon, rabbit, box). | `theme.css` |
| **Legal pages** | The privacy policy (`/privacy`) and terms of use (`/terms`), open to everyone signed in or not. Google sign-in links to them. Text in the `privacy` and `terms` locale keys; bump `LEGAL_UPDATED` with any change in substance. | `routes/Legal.tsx`, `VITE_CONTACT_EMAIL` |
