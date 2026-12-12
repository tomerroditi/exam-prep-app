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
/** A passage with `[[answer|distractor|distractor]]` where each connective goes. */
export interface Passage {
  t: string;
  p: string;
  q: { q: string; a: string; d: string[] }[];
}

export const CATS = raw.CATS as unknown as Record<Category, CategoryInfo>;
/** The categories a child is asked to tell apart. "example" is taught but not asked as a group. */
export const MAIN = raw.MAIN as unknown as Category[];
export const WORDS = raw.WORDS as unknown as Word[];
export const FILL = raw.FILL as unknown as FillItem[][];
export const READ = raw.READ as unknown as Passage[];

export const categoryOf = (word: string): Category | undefined => WORDS.find((x) => x.w === word)?.c;

/** A connective that is written attached to the next word (ש, ו, כש): shown with "..." on its own. */
export const joins = (word: string): boolean => /\sש$|\sו$|^כש$/.test(word);
export const shown = (word: string): string => (joins(word) ? `${word}...` : word);

/** The two halves of a sentence around its connective, and whether a space follows the connective. */
export function around(sentence: string, word: string): { before: string; after: string; gap: string } {
  const [before, after] = sentence.split("{}");
  return { before, after, gap: joins(word) || /^[,.:;]/.test(after) ? "" : " " };
}
