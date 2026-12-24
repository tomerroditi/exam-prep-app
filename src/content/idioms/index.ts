// Typed access to the "idioms" unit content (Hebrew, grade 4): ביטויים, ניבים ופתגמים.
// The raw file is a verbatim port; this file is the only place that knows its shapes.
import type { PickStep } from "../../units/kit/PickRound";
import * as raw from "./data.raw";

export const UNIT_ID = "he-idioms-grade4";
/** Language the unit's teaching content is written in, independent of the UI locale. */
export const CONTENT_LOCALE = "he";
export const CONTENT_DIR = "rtl";

/** What a child's answer is tallied under: expressions and idioms, proverbs, and literal or figurative meaning. */
export type Topic = "idi" | "prv" | "lit";

/** A question as the author's generators build it: head and body HTML, explanation HTML (trusted repo content). */
export interface RawQuestion {
  head: string;
  body: string;
  opts: string[];
  ans: string;
  after: string;
  one?: number;
  /** The topic the question is tallied under, when the generator sets it. */
  topic?: Topic;
  /** The monster's sentence, with the wrong meaning marked. */
  say?: string;
}
export type QuizId = "ctx" | "idi" | "fill" | "prv" | "type" | "lit" | "race";

/** Five passages per level, with `[[answer|distractor]]` where an expression is chosen. */
export const READ = raw.READ as unknown as { t: string; p: string; q: { q: string; a: string; d: string[] }[] }[][];

/** The author's question generators, one per quiz, plus the monster's and the race's questions. */
export const GEN = raw.GEN as unknown as Record<QuizId, (level: number, count?: number) => RawQuestion[]> & {
  fix: (level: number, count: number) => RawQuestion[];
  race: (level: number, count: number) => RawQuestion[];
};
/** The author's content for the shared games. */
export const GAME = raw.GAME as unknown as {
  mons: [string, string, string];
  /** The escape room's four locks: the quiz each draws from, and its topic. */
  locks: [QuizId, Topic][];
  fish: (level: number) => { title: string; goal: string; how: string; help: string; list: { w: string; ok: boolean; lab: string }[] }[];
  /** The wheel's expressions; call it before `wheel`, which asks about the same ones. */
  wheelLabels: (level: number) => string[];
  wheel: (level: number) => { g: number; chips: [string, string][]; q: RawQuestion }[];
};

/** A round of the two doors (a phrase in its literal or its figurative meaning), as the kit's two-choice game. */
export const kindRound = raw.kindRound as unknown as (level: number) => PickStep[];
/** A key for each right door. */
export const kindPrizes = raw.kindPrizes as unknown as (n: number) => string[];

/** The word basket: four paragraphs per level, with `{word|spare}` where a word fell out of an expression. */
export const BASKET = raw.STORM as unknown as { t: string; p: string }[][];
/** A paragraph's missing words, in order. */
export const basketSlots = raw.bSlots as unknown as (p: string) => string[];
/** The basket for a paragraph: its words, and two of its spare words above the easy level. */
export const basketBag = raw.basketBag as unknown as (level: number, p: string) => string[];

/** Six pairs per level: an expression and its meaning. */
export const memoryPairs = raw.memoryPairs as unknown as (level: number) => [string, string][];
/** The memory game's score from its number of tries. */
export const memoryScore = raw.memoryScore as unknown as (moves: number) => number;

/** One question of the frog and the balloons: an expression (`e`), its meaning (`m`), the answer and the options. */
export interface IdiomQuestion {
  e: string;
  m: string;
  a: string;
  opts: string[];
}
/** Eight questions for the frog's lily pads: a meaning, and three expressions to jump to. */
export const frogRound = raw.frogRound as unknown as (level: number) => IdiomQuestion[];
/** Eight questions for the balloons: an expression with a word missing, and four words. */
export const balloonRound = raw.balloonRound as unknown as (level: number) => IdiomQuestion[];
/** The balloon question's expression, with a blank for the missing word (HTML). */
export const holeText = raw.holeText as unknown as (q: IdiomQuestion) => string;
/** Why the answer is right: the expression and its meaning (HTML). */
export const whyText = raw.whyTxt as unknown as (q: IdiomQuestion) => string;
/** The two boards of the matching threads: five expressions with their meanings, then four proverbs with their lessons. */
export const matchBoards = raw.matchBoards as unknown as (level: number) => ["i" | "p", [string, string][]][];

const help = raw.HELP as unknown as Record<Topic, () => string>;
/** Explanation HTML for a topic. Trusted repo content; render only through <Html>. */
export const helpHtml = (topic: Topic): string => help[topic]();
/** The lesson's cards, with the ids of `LESSON_PARTS` for the jump links. Trusted repo content. */
export const lessonHtml = raw.lessonHtml as unknown as () => string;
/** The lesson cards' ids, in order. */
export const LESSON_PARTS = ["lr1", "lr2", "lr3", "lr4", "lr5", "lr6", "lr7", "lr8", "lr9", "lr10", "lr11", "lr12"];
