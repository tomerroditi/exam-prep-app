// Typed access to the "adjectives" unit content (Hebrew, grade 4): שם תואר.
// The raw file is a verbatim port; this file is the only place that knows its shapes.
import type { PickStep } from "../../units/kit/PickRound";
import * as raw from "./data.raw";

export const UNIT_ID = "he-adjectives-grade4";
/** Language the unit's teaching content is written in, independent of the UI locale. */
export const CONTENT_LOCALE = "he";
export const CONTENT_DIR = "rtl";

/** What a child's answer is tallied under: finding an adjective, its agreement with the noun, the definite article and word order. */
export type Topic = "id" | "agree" | "def";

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
export type QuizId = "fill" | "def" | "kindq" | "cat" | "phrase" | "opp";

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

/** A round of the two doors (noun or adjective) and of the detective's flashlight (tap the adjective in a sentence), as the kit's two-choice game, with the prize each right answer wins. */
export const kindRound = raw.kindRound as unknown as (level: number) => PickStep[];
export const kindPrizes = raw.kindPrizes as unknown as () => string[];
export const spotRound = raw.spotRound as unknown as (level: number) => PickStep[];
export const spotPrizes = raw.spotPrizes as unknown as () => string[];

/** The basket of descriptions: five paragraphs per level, with `{word}` where an adjective fell out. */
export const BASKET = raw.STORM as unknown as { t: string; p: string }[][];
/** A paragraph's missing words, in order. */
export const basketSlots = raw.bSlots as unknown as (p: string) => string[];
/** The basket for a paragraph: its words, and two spare forms above the easy level. */
export const basketBag = raw.basketBag as unknown as (level: number, words: string[]) => string[];
/** Why a word takes its form (HTML). */
export const formWhy = raw.whyF as unknown as (word: string) => string;

/** Six pairs per level: two opposite adjectives in the level's form. */
export const memoryPairs = raw.memoryPairs as unknown as (level: number) => [string, string][];
/** The memory game's score from its number of tries. */
export const memoryScore = raw.memoryScore as unknown as (moves: number) => number;

const help = raw.HELP as unknown as Record<Topic, () => string>;
/** Explanation HTML for a topic. Trusted repo content; render only through <Html>. */
export const helpHtml = (topic: Topic): string => help[topic]();
/** The lesson's cards, with the ids of `LESSON_PARTS` for the jump links. Trusted repo content. */
export const lessonHtml = raw.lessonHtml as unknown as () => string;
/** The lesson cards' ids, in order. */
export const LESSON_PARTS = ["lr1", "lr2", "lr3", "lr4", "lr5", "lr6", "lr7", "lr8", "lr9", "lr10", "lr11"];
