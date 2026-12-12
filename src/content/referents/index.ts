// Typed access to the "referents" unit content (Hebrew, grade 4): מאזכרים.
// The raw files are a verbatim port; this file is the only place that knows their shapes.
import * as raw from "./data.raw";
import { LESSON as rawLesson } from "./lesson.raw";

export const UNIT_ID = "he-referents-grade4";
/** Language the unit's teaching content is written in, independent of the UI locale. */
export const CONTENT_LOCALE = "he";
export const CONTENT_DIR = "rtl";

/** What an activity practises: what is tallied and reported. */
export type Topic = "spot" | "refer" | "agree" | "possessive" | "synonym" | "number";

/** Part A: a sentence and the referents in it. */
export interface MarkSentence {
  s: string;
  /** The referents, as they are written in the sentence. */
  t: string[];
  why: string;
}
/** Part B: a word with a possessive ending, in its sentence, and the same in two words. */
export interface SplitItem {
  pre: string;
  w: string;
  post: string;
  a: string;
  /** Other spellings that are also right. */
  alt?: string[];
}
/** Part C: a referent in the passage and who it means (an index into `PASSAGE_OPTIONS`). */
export interface PassageItem {
  w: string;
  a: number;
  /** The words in the passage it refers to, highlighted after the answer. */
  ref: string;
  why: string;
}
/** "Who is it?": the referent's place in the sentence and the places of the words it means. */
export interface WhoItem {
  s: string;
  m: number;
  a: number[];
  why: string;
}
/** A sentence with `{}` where a word goes, its options and the index of the right one. */
export interface BlankItem {
  s: string;
  o: string[];
  a: number;
  why: string;
}
/** A sentence with one `{word}` marked: is it a referent? */
export interface IsReferentItem {
  s: string;
  y: boolean;
  why: string;
}
/** Two words to join into one word with a possessive ending. */
export interface JoinItem {
  w: string;
  o: string[];
  a: number;
}
/** A short story with `[[answer|distractor|distractor]]` where each referent goes. */
export interface Story {
  t: string;
  p: string;
}

export const MARK = raw.A as unknown as MarkSentence[];
export const SPLIT = raw.B as unknown as SplitItem[];
/** The passage of part C, with each asked-about word in `[brackets]`. */
export const PASSAGE = raw.PASSAGE as unknown as string;
export const PASSAGE_OPTIONS = raw.COPT as unknown as string[];
export const PASSAGE_ITEMS = raw.C as unknown as PassageItem[];
export const WHO = raw.G1 as unknown as WhoItem[];
export const COMPLETE = raw.G2 as unknown as BlankItem[];
export const IS_REFERENT = raw.G3 as unknown as IsReferentItem[];
/** Memory pairs: one word with a possessive ending, and the same in two words. */
export const PAIRS = raw.G4 as unknown as [oneWord: string, twoWords: string][];
export const STORIES = raw.G5 as unknown as Story[];
export const SYNONYM = raw.G6 as unknown as BlankItem[];
export const NUMBER = raw.G7 as unknown as BlankItem[];
export const JOIN = raw.G8 as unknown as JoinItem[];
/** The lesson, as HTML (trusted unit content). */
export const LESSON_HTML = rawLesson as unknown as string;

/** A word without the punctuation that follows it in a sentence. */
export const clean = (word: string) => word.replace(/[.,!?:;]/g, "");
/**
 * Two answers typed for part B are the same when they differ only in spaces or in a leading ה
 * ("כדור שלו" is accepted for "הכדור שלו"), as on the original page.
 */
export const sameTwoWords = (a: string, b: string) => normalize(a) === normalize(b);
const normalize = (s: string) =>
  s
    .trim()
    .replace(/\s+/g, " ")
    .split(" ")
    .map((w) => w.replace(/^ה/, ""))
    .join(" ");
