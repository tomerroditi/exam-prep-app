// Typed access to the "roots" unit content (Hebrew, grade 4): שורשים ומשפחות מילים.
// The raw file is a verbatim port; this file is the only place that knows its shapes.
import * as raw from "./data.raw";

export const UNIT_ID = "he-roots-grade4";
/** Language the unit's teaching content is written in, independent of the UI locale. */
export const CONTENT_LOCALE = "he";
export const CONTENT_DIR = "rtl";

/** What a child's answer is tallied under: finding the root, telling a word family, the word that fits a sentence, spelling by the root. */
export type Topic = "root" | "fam" | "noun" | "spell";

/** A word family: its root (end letters written plain), its words, words that look or mean alike but are not in it, and which meaning when a root has two. */
export interface Family {
  r: string;
  w: string[];
  x: string[];
  lab?: string;
}

/** A question as the author's generators build it: head and body HTML, explanation HTML (trusted repo content). */
export interface RawQuestion {
  head: string;
  body: string;
  opts: string[];
  ans: string;
  after: string;
  /** The monster's sentence, with the mistake marked. */
  say?: string;
}
export type QuizId = "root" | "odd" | "same" | "noun" | "fill" | "spell";

/** A passage with `[word]` where a word of the root goes, and two words of the root that do not fit. */
export interface GapPassage {
  r: string;
  p: string;
  ans: string[];
  x: string[];
}
/** A passage hiding four words of one family, each in `[ ]`. */
export interface HiddenFamily {
  r: string;
  p: string;
  ans: string[];
}
/** One word of the tower: in the family (`y` 1) or not, and the family it is asked about. */
export interface TowerWord {
  w: string;
  y: 0 | 1;
  f: Family;
}

/** Four passages per level, with `[[answer|distractor|distractor]]` where a word is chosen. */
export const READ = raw.READ as unknown as { t: string; p: string; q: { q: string; a: string; d: string[] }[] }[][];
/** The word families of each level. */
export const FAMS = raw.FAMS as unknown as Family[][];

/** A root as it is written: letters with hyphens, the last one in its end form (כ-ת-ב, ח-ל-ם). */
export const rootLabel = raw.rt as unknown as (root: string) => string;
/** The root with its meaning, when the root has two. */
export const familyLabel = raw.rl as unknown as (f: Family) => string;
/** A word with its end letters written plain, to compare letters with a root. */
export const plainLetters = raw.nrm as unknown as (word: string) => string;
/** "משפחת כ-ת-ב: כתב, כותבת…" as HTML. */
export const familyText = raw.famTxt as unknown as (f: Family) => string;

/** The author's question generators, one per quiz, plus the monster's and the race's questions. */
export const GEN = raw.GEN as unknown as Record<QuizId | "pick", (level: number) => RawQuestion[]> & {
  fix: (level: number, count: number) => RawQuestion[];
  race: (level: number, count: number) => RawQuestion[];
};
/** The author's content for the five shared games. */
export const GAME = raw.GAME as unknown as {
  mons: [string, string, string];
  /** The escape room's four locks: the quiz each draws from, and its topic. */
  locks: [QuizId | "pick", Topic][];
  fish: (level: number) => { title: string; goal: string; how: string; help: string; list: { w: string; ok: boolean; lab: string }[] }[];
  /** The wheel's roots; call it before `wheel`, which asks about the same roots. */
  wheelLabels: (level: number) => string[];
  wheel: (level: number) => { g: number; chips: [string, string][]; q: RawQuestion }[];
};

/** The root miners' words: a family and one of its words with letters added to the root. */
export const mineList = raw.mineList as unknown as (level: number) => { f: Family; w: string }[];
export const gapsList = raw.gapsList as unknown as (level: number) => GapPassage[];
export const hideList = raw.hideList as unknown as (level: number) => HiddenFamily[];
/** Twelve words: two towers of six, each four of the family and two that are not. */
export const towerList = raw.towerList as unknown as (level: number) => TowerWord[];
export const BRICK = raw.BRICK as unknown as string[];
/** Six pairs of words, each pair of one family. */
export const memoryPairs = raw.memoryPairs as unknown as (level: number) => [string, string][];
/** The memory game's score from its number of tries. */
export const memoryScore = raw.memoryScore as unknown as (moves: number) => number;

const help = raw.HELP as unknown as Record<Topic, () => string>;
/** Explanation HTML for a topic. Trusted repo content; render only through <Html>. */
export const helpHtml = (topic: Topic): string => help[topic]();
/** The lesson's cards, with ids lr1…lr7 for the jump links. Trusted repo content. */
export const lessonHtml = raw.lessonHtml as unknown as () => string;
