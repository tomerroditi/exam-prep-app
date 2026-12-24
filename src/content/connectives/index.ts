// Typed access to the "connectives" unit content (Hebrew, grade 4): מילות קישור.
// The raw data is a verbatim port; this file is the only place that knows its shapes.
import * as raw from "./data.raw";

export const UNIT_ID = "he-connectives-grade4";
/** Language the unit's teaching content is written in, independent of the UI locale. */
export const CONTENT_LOCALE = "he";
export const CONTENT_DIR = "rtl";

/** The kind of link a connective makes. It is also the unit's topic: what is tallied and reported. */
export type Category = "time" | "cause" | "result" | "contrast" | "add" | "explain" | "example";

export interface CategoryInfo {
  /** Name. */
  n: string;
  /** The question that reveals the category. */
  q: string;
  hex: string;
  /** Description. */
  d: string;
  /** Example sentence (trusted HTML: the connective is in <b>). */
  ex: string;
}
export interface Word {
  w: string;
  c: Category;
  /** The level the word is introduced at. */
  l: number;
}
/** A sentence with `{}` where the connective goes. */
export interface FillItem {
  s: string;
  a: string;
  d: string[];
  c: Category;
}

export const CATS = raw.CATS as unknown as Record<Category, CategoryInfo>;
/** The categories a child is asked to tell apart. "example" is taught but not asked as a group. */
export const MAIN = raw.MAIN as unknown as Category[];
export const WORDS = raw.WORDS as unknown as Word[];
export const FILL = raw.FILL as unknown as FillItem[][];
/** Two passages per level, with `[[answer|distractor|distractor]]` where each connective goes. */
export const READ = raw.READ as unknown as { t: string; p: string; q: { q: string; a: string; d: string[] }[] }[][];

/** A question as the author's game code builds it: head plain text, body and explanation HTML (trusted repo content). */
export interface RawQuestion {
  head: string;
  body: string;
  opts: string[];
  ans: string;
  after: string;
  /** The connective the question is about. */
  word: string;
  /** The monster's sentence, with the mistake marked. */
  say?: string;
}
export type QuizId = "fill" | "classify" | "relation" | "tf";
/** The author's questions for the monster and for the race. */
export const GEN = raw.GEN as unknown as Record<"fix" | "race", (level: number, count: number) => RawQuestion[]>;
/** The author's content for the five games. */
export const GAME = raw.GAME as unknown as {
  mons: [string, string, string];
  /** The escape room's four locks: the quiz each draws from. */
  locks: [QuizId, string][];
  fish: (level: number) => { title: string; goal: string; how: string; help: string; list: { w: string; ok: boolean; lab: string }[] }[];
  wheelLabels: string[];
  wheel: (level: number) => { g: number; chips: [string, string][]; q: RawQuestion }[];
};

export const categoryOf = (word: string): Category | undefined => WORDS.find((x) => x.w === word)?.c;

/** A connective that is written attached to the next word (ש, ו, כש): shown with "..." on its own. */
export const joins = raw.joins as unknown as (word: string) => boolean;
export const shown = (word: string): string => (joins(word) ? `${word}...` : word);

/** The two halves of a sentence around its connective, and whether a space follows the connective. */
export function around(sentence: string, word: string): { before: string; after: string; gap: string } {
  const [before, after] = sentence.split("{}");
  return { before, after, gap: joins(word) || /^[,.:;]/.test(after) ? "" : " " };
}

/** "Didn't get it?": how to tell the kind of link, every group with its question. Trusted repo content. */
export const helpHtml = raw.helpAll as unknown as () => string;
