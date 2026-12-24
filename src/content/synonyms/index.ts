// Typed access to the "synonyms" unit content (Hebrew, grade 4): מילים נרדפות והפכים.
// The raw file is a verbatim port; this file is the only place that knows its shapes.
import type { PickStep } from "../../units/kit/PickRound";
import * as raw from "./data.raw";

export const UNIT_ID = "he-synonyms-grade4";
/** Language the unit's teaching content is written in, independent of the UI locale. */
export const CONTENT_LOCALE = "he";
export const CONTENT_DIR = "rtl";

/** What a child's answer is tallied under: synonyms, opposites, and a word understood from its sentence. */
export type Topic = "syn" | "opp" | "ctx";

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
export type QuizId = "ctx" | "fit" | "kindq" | "opp" | "syn" | "race";

/** Six passages per level, with `[[answer|distractor]]` where a word is chosen. */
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
  /** The wheel's words; call it before `wheel`, which asks about the same words. */
  wheelLabels: (level: number) => string[];
  wheel: (level: number) => { g: number; chips: [string, string][]; q: RawQuestion }[];
};

/** A round of the two doors (synonyms or opposites) and of the detective's flashlight (tap the synonym or the opposite in a sentence), as the kit's two-choice game, with the prize each right answer wins. */
export const kindRound = raw.kindRound as unknown as (level: number) => PickStep[];
export const kindPrizes = raw.kindPrizes as unknown as () => string[];
export const spotRound = raw.spotRound as unknown as (level: number) => PickStep[];
export const spotPrizes = raw.spotPrizes as unknown as () => string[];

/** The word basket: five paragraphs per level, with `{word|spare}` where a word fell out. */
export const BASKET = raw.STORM as unknown as { t: string; p: string }[][];
/** A paragraph's missing words, in order. */
export const basketSlots = raw.bSlots as unknown as (p: string) => string[];
/** The basket for a paragraph: its words, and two of its spare words above the easy level. */
export const basketBag = raw.basketBag as unknown as (level: number, p: string) => string[];

/** Six pairs per level: opposites at the easy level, synonyms above it. */
export const memoryPairs = raw.memoryPairs as unknown as (level: number) => [string, string][];
/** The memory game's score from its number of tries. */
export const memoryScore = raw.memoryScore as unknown as (moves: number) => number;

/** One question of the frog and the balloons: a word, whether its synonym (`s`) or its opposite (`o`) is wanted, the answer and the options. */
export interface PairQuestion {
  k: "s" | "o";
  w: string;
  a: string;
  opts: string[];
}
/** Eight questions for the frog's lily pads: three options each. */
export const frogRound = (level: number) => (raw.mixQ as unknown as (L: number, n: number) => PairQuestion[])(level, 8);
/** Eight questions for the balloons: four options each. */
export const balloonRound = raw.balloonRound as unknown as (level: number) => PairQuestion[];
/** What the question asks for, and why its answer is right (HTML). */
export const askText = raw.askTxt as unknown as (q: PairQuestion) => string;
export const whyText = raw.whyTxt as unknown as (q: PairQuestion) => string;
/** The two boards of the matching threads: five pairs of opposites, then five pairs of synonyms. */
export const matchBoards = raw.matchBoards as unknown as (level: number) => ["o" | "s", [string, string][]][];

const help = raw.HELP as unknown as Record<Topic, () => string>;
/** Explanation HTML for a topic. Trusted repo content; render only through <Html>. */
export const helpHtml = (topic: Topic): string => help[topic]();
/** The lesson's cards, with the ids of `LESSON_PARTS` for the jump links. Trusted repo content. */
export const lessonHtml = raw.lessonHtml as unknown as () => string;
/** The lesson cards' ids, in order. */
export const LESSON_PARTS = ["lr1", "lr2", "lr3", "lr4", "lr5", "lr6", "lr7", "lr8", "lr9", "lr10", "lr11"];
