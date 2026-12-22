// Typed access to the "gender" unit content (Hebrew, grade 4): זכר ונקבה, יחיד ורבים.
// The raw file is a verbatim port; this file is the only place that knows its shapes.
import type { PickStep } from "../../units/kit/PickRound";
import * as raw from "./data.raw";

export const UNIT_ID = "he-gender-number-grade4";
/** Language the unit's teaching content is written in, independent of the UI locale. */
export const CONTENT_LOCALE = "he";
export const CONTENT_DIR = "rtl";

/** What a child's answer is tallied under: telling masculine from feminine, singular/plural/dual, agreement in a sentence. */
export type Topic = "gen" | "num" | "agree";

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
  /** The monster's sentence, with the wrong word marked. */
  say?: string;
}
export type QuizId = "fill" | "det" | "king" | "cat" | "phrase" | "plu";

/** Six passages per level, with `[[answer|distractor]]` where a word is chosen. */
export const READ = raw.READ as unknown as { t: string; p: string; q: { q: string; a: string; d: string[] }[] }[][];

/** The author's question generators, one per quiz, plus the monster's and the race's questions. */
export const GEN = raw.GEN as unknown as Record<QuizId, (level: number) => RawQuestion[]> & {
  fix: (level: number, count: number) => RawQuestion[];
  race: (level: number, count: number) => RawQuestion[];
};
/** The author's content for the five shared games. */
export const GAME = raw.GAME as unknown as {
  mons: [string, string, string];
  /** The escape room's four locks: the quiz each draws from, and its topic. */
  locks: [QuizId, Topic][];
  fish: (level: number) => { title: string; goal: string; how: string; help: string; list: { w: string; ok: boolean; lab: string }[] }[];
  /** The wheel's nouns; call it before `wheel`, which asks about the same nouns. */
  wheelLabels: (level: number) => string[];
  wheel: (level: number) => { g: number; chips: [string, string][]; q: RawQuestion }[];
};

/** A round of the kingdoms' gate (the kit's two-choice game), and the crown each right answer wins. */
export const kingRound = raw.kingRound as unknown as (level: number) => PickStep[];
export const kingPrizes = raw.kingPrizes as unknown as () => string[];

/** The word basket: five paragraphs per level, with `{word}` where a word fell out. */
export const BASKET = raw.STORM as unknown as { t: string; p: string }[][];
/** A paragraph's missing words, in order. */
export const basketSlots = raw.bSlots as unknown as (p: string) => string[];
/** The basket for a paragraph: its words, and two spare forms above the easy level. */
export const basketBag = raw.basketBag as unknown as (level: number, words: string[]) => string[];
/** Why a word takes its form (HTML). */
export const formWhy = raw.whyF as unknown as (word: string) => string;

/** Six pairs per level: a noun in the singular and in the plural. */
export const memoryPairs = raw.memoryPairs as unknown as (level: number) => [string, string][];
/** The memory game's score from its number of tries. */
export const memoryScore = raw.memoryScore as unknown as (moves: number) => number;

const help = raw.HELP as unknown as Record<Topic, () => string>;
/** Explanation HTML for a topic. Trusted repo content; render only through <Html>. */
export const helpHtml = (topic: Topic): string => help[topic]();
/** The lesson's cards, with the ids of `LESSON_PARTS` for the jump links. Trusted repo content. */
export const lessonHtml = raw.lessonHtml as unknown as () => string;
/** The lesson cards' ids, in order. */
export const LESSON_PARTS = ["lr1", "lr2", "lr3", "lr4", "lr5", "lr6", "lr7", "lr8", "lr9", "lr10"];
