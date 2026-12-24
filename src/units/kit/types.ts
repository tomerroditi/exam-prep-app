// The unit kit: the screens most units share (level picker, play frame, result, class
// progress, bonus games), written once. A unit hands the kit its content, its activities and
// its rules as a `UnitKit`; whatever is special about the unit stays in the unit.
import type { ComponentType, ReactNode } from "react";
import type { TopicTally } from "../../data/types";
import type { ProgressRules } from "../../domain/progress";

export interface KitActivity {
  /** Saved in `attempts.activity_id`. The activity called "learn" is the unit's lesson page. */
  id: string;
  icon: string;
  bg: string;
  color: string;
  /**
   * Played for a score and saved as an attempt. It counts toward finishing a level when the
   * unit's rules list it in `scoredIds`; a scored activity that is not listed is an extra game.
   */
  scored: boolean;
  wide?: boolean;
  game?: boolean;
  /** The topic whose explanation helps most with this activity. */
  topic?: string;
  /** Not scored: opens the unit's lesson page on this lesson (`?lesson=<id>`), for a unit with more than one. */
  lesson?: boolean;
  /**
   * The part of the task list the activity is in. A heading (`sections.<section>.title|sub`) opens
   * the list where the part changes.
   */
  section?: string;
}

export interface ActivityResult {
  correct: number;
  total: number;
  /** Overrides correct/total when the game scores differently (penalties, move counts). */
  score?: number;
  topics: Record<string, TopicTally>;
  /** Extra review block shown on the result screen. */
  extra?: ReactNode;
}

export interface ActivityProps {
  level: number;
  onFinish: (result: ActivityResult) => void;
  /** Opens the unit's explanation of a topic. Does nothing in a unit without explanations. */
  onHelp: (topic: string) => void;
}

/** One multiple-choice question, as the unit's author wrote it. */
export interface Question {
  topic: string;
  /** The word or sentence being asked about; used to avoid repeats in mixed rounds. */
  key: string;
  head: string;
  /** The head is trusted HTML (the author's own markup), not plain text. */
  headHtml?: boolean;
  body: ReactNode;
  opts: string[];
  ans: string;
  /** Explanation HTML (trusted unit content). */
  after: string;
  /** one: a single column; three: three columns; lines: a column of whole sentences; letters: big single letters. */
  optsClass?: "one" | "three" | "lines" | "letters";
  /** How an option is shown, when that is more than its text. */
  optLabel?: (opt: string) => ReactNode;
}

/** A text with `[[answer|distractor|distractor]]` where a word is chosen, and questions about it (there may be none). */
export interface Passage {
  t: string;
  p: string;
  q: { q: string; a: string; d: string[] }[];
}

export interface UnitKit {
  /** Equals `units.id` in the database. */
  id: string;
  icon: string;
  locale: string;
  dir: "rtl" | "ltr";
  rules: ProgressRules;
  activities: KitActivity[];
  /**
   * The unit's content strings. The kit reads `unit.*`, `acts.<id>.n|p`, `q.*`, `finish.*`,
   * `report.*` and `topics.<topic>` (and `read.*` when the unit uses `PassageRound`, `memory.*`
   * with `MemoryGame`, `unit.extrasTitle|extrasIntro` when it has extra games): a new unit's
   * strings file starts as a copy of those keys.
   */
  c: (key: string, vars?: Record<string, unknown>) => string;
  cList: (key: string) => string[];
  /** The unit's lesson page. It reads the level from `?level=` if it needs one. */
  Learn: ComponentType<{ base: string }>;
  /** The game or quiz for a scored activity. */
  renderActivity: (activity: KitActivity, props: ActivityProps) => ReactNode;
  /** A mixed round of the unit's own multiple-choice questions, for bonus games. */
  mixedQuestions: (level: number, count: number) => Question[];
  /** Explanation HTML for a topic (trusted unit content). Without it the unit has no help buttons. */
  helpHtml?: (topic: string) => string;
  /** The unit's own name for a level ("קומה 2"), when it is not easy, medium or hard. */
  /**
   * The unit is walked only through its own map: the result screen offers no "on to the next
   * level" button (a building, whose author asked for no "floor up" buttons).
   */
  mapOnly?: boolean;
  levelName?: (level: number) => string;
  /** A level's one-line description, when the unit words its own. */
  levelDesc?: (level: number) => string;
  /** What a round counts, for "8 <thing> out of 10". Default: right answers. */
  resultUnit?: (activityId: string) => string;
  /** A review of the questions a quiz round got wrong, for the result screen. */
  reviewMissed?: (missed: Question[]) => ReactNode;
}
