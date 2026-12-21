// Typed access to the "referents" unit content (Hebrew, grade 4): מאזכרים.
// The raw file is a verbatim port; this file is the only place that knows its shapes.
import * as raw from "./data.raw";

export const UNIT_ID = "he-referents-grade4";
/** Language the unit's teaching content is written in, independent of the UI locale. */
export const CONTENT_LOCALE = "he";
export const CONTENT_DIR = "rtl";

/** What a child's answer is tallied under: matching the referent, whom it means, spotting one, synonyms, number words, possessive endings. */
export type Topic = "match" | "ref" | "find" | "syn" | "num" | "own";

/**
 * A pair of sentences from the bank: the first says who, the second has the referent in braces;
 * then whom it means, and its family of referents (a key of `FAM`) or its own wrong options.
 */
export type BankItem = [first: string, second: string, means: string, family: string | string[]];
/** A word with a possessive ending, the same in two words, and the others of its kind. */
export interface Possessive {
  w: string;
  full: string;
  all: { w: string; full: string }[];
}

/** A question as the author's generators build it: head plain text, body and explanation HTML (trusted repo content). */
export interface RawQuestion {
  head: string;
  body: string;
  opts: string[];
  ans: string;
  after: string;
  /** The monster's sentence, with the mistake marked. */
  say?: string;
}
export type QuizId = "fill" | "isit" | "syn" | "num" | "join";

/** The sentence pairs at each level. */
export const BANK = raw.BANK as unknown as BankItem[][];
/** Sentences with every referent in them, comma-separated, at each level. */
export const MARK = raw.MARK as unknown as [sentence: string, referents: string][][];
/** Two passages per level, with `[[answer|distractor|distractor]]` where each referent goes. */
export const READ = raw.READ as unknown as { t: string; p: string; q: { q: string; a: string; d: string[] }[] }[][];

export const ansOf = raw.ansOf as unknown as (x: BankItem) => string;
export const strip = raw.strip as unknown as (word: string) => string;
export const cleanW = raw.cleanW as unknown as (word: string) => string;
/** Why the referent is right, as explanation HTML. */
export const whyOf = raw.whyOf as unknown as (x: BankItem) => string;
/** The positions, in the first sentence, of the word the referent means. */
export const refIdx = raw.refIdx as unknown as (x: BankItem) => number[];
/** A typed two-word answer, compared without the article and extra spaces. */
export const sameTwoWords = (a: string, b: string): boolean => (raw.norm as unknown as (s: string) => string)(a) === (raw.norm as unknown as (s: string) => string)(b);
/** `count` possessives of a level. */
export const possessives = raw.poss as unknown as (level: number, count: number) => Possessive[];
/** The memory game's score from its number of tries. */
export const memoryScore = raw.memoryScore as unknown as (moves: number) => number;

/** The author's question generators, one per quiz, plus the monster's and the race's questions. */
export const GEN = raw.GEN as unknown as Record<QuizId, (level: number) => RawQuestion[]> & {
  fix: (level: number, count: number) => RawQuestion[];
  race: (level: number, count: number) => RawQuestion[];
};
/** The author's content for the five games. */
export const GAME = raw.GAME as unknown as {
  mons: [string, string, string];
  /** The escape room's four locks: the quiz each draws from, and its topic. */
  locks: [QuizId, Topic][];
  fish: (level: number) => { title: string; goal: string; how: string; help: string; list: { w: string; ok: boolean; lab: string }[] }[];
  wheelLabels: string[];
  wheel: (level: number) => { g: number; chips: [string, string][]; q: RawQuestion }[];
};

const help = raw.HELP as unknown as Record<Topic, () => string>;
/** Explanation HTML for a topic. Trusted repo content; render only through <Html>. */
export const helpHtml = (topic: Topic): string => help[topic]();
/** The lesson's opening cards: what a referent is, why, how to find one, and its kinds. Trusted repo content. */
export const lessonHtml = raw.explain as unknown as () => string;
