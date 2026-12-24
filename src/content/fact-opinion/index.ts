// Typed access to the "fact-opinion" unit content (Hebrew, grade 4): עובדה ודעה.
// The raw file is a verbatim port; this file is the only place that knows its shapes.
import type { PickStep } from "../../units/kit/PickRound";
import * as raw from "./data.raw";

export const UNIT_ID = "he-fact-opinion-grade4";
/** Language the unit's teaching content is written in, independent of the UI locale. */
export const CONTENT_LOCALE = "he";
export const CONTENT_DIR = "rtl";

/** What a child's answer is tallied under: fact or opinion, the words that give it away, generalizations, and a reasoned opinion. */
export type Topic = "fo" | "sig" | "hk" | "arg";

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
  /** The monster's sentence. */
  say?: string;
}
export type QuizId = "fo" | "sig" | "hk" | "arg" | "race";

/** Five passages per level, with `[[answer|distractor]]` where a word is chosen. */
export const READ = raw.READ as unknown as { t: string; p: string; q: { q: string; a: string; d: string[] }[] }[][];

/** The author's question generators, one per quiz, plus the monster's and the race's questions. */
export const GEN = raw.GEN as unknown as Record<QuizId, (level: number, count?: number) => RawQuestion[]> & {
  fix: (level: number, count: number) => RawQuestion[];
};
/** The author's content for the shared games. */
export const GAME = raw.GAME as unknown as {
  mons: [string, string, string];
  /** The escape room's four locks: the quiz each draws from, and its topic. */
  locks: [QuizId, Topic][];
  fish: (level: number) => { title: string; goal: string; how: string; help: string; list: { w: string; ok: boolean; lab: string }[] }[];
  /** The wheel's topics; call it before `wheel`, which asks about the same sentences. */
  wheelLabels: (level: number) => string[];
  wheel: (level: number) => { g: number; chips: [string, string][]; q: RawQuestion }[];
};

/** A round of the detective's flashlight: three sentences of a passage, tap the opinion. */
export const spotRound = raw.spotRound as unknown as (level: number) => PickStep[];
export const spotPrizes = raw.spotPrizes as unknown as () => string[];

/** The word basket: three paragraphs per level, with `{word|spare}` where a word fell out. */
export const BASKET = raw.STORM as unknown as { t: string; p: string }[][];
/** A paragraph's missing words, in order. */
export const basketSlots = raw.bSlots as unknown as (p: string) => string[];
/** The basket for a paragraph: its words, and two of its spare words above the easy level. */
export const basketBag = raw.basketBag as unknown as (level: number, p: string) => string[];

/** Six pairs per level: a fact and an opinion on the same subject. */
export const memoryPairs = raw.memoryPairs as unknown as (level: number) => [string, string][];
/** The memory game's score from its number of tries. */
export const memoryScore = raw.memoryScore as unknown as (moves: number) => number;

/** One step of the author's everyday-life games: the options, the answer, its topic and why (HTML), and a "did you know". */
export interface SceneStep {
  opts: string[];
  ans: string;
  topic: Topic;
  after: string;
  fun?: string;
}
/** The newspaper: two articles, each sentence goes to the news page (fact) or the opinion column. */
export const newsRound = raw.newsRound as unknown as (level: number) => (SceneStep & { h: string; s: string })[];
/** A chat message: who wrote it, and what. */
export interface Said {
  n: string;
  s: string;
}
/** The class group chat: six conversations, tap the message the question asks for. */
export const chatRound = raw.chatRound as unknown as (level: number) => (SceneStep & { c: { t: string; q: string; m: Said[] } })[];
/** The supermarket: eight packs with three lines each, find the fact or the advert. */
export const shopRound = raw.shopRound as unknown as (level: number) => (SceneStep & { x: { n: string; e: string; k: "f" | "o" } })[];
/** The class assembly: six questions, three children give their reasons, pick the best. */
export const asmRound = raw.asmRound as unknown as (level: number) => (SceneStep & { x: { q: string }; ms: Said[] })[];
/** A fictional chat name's face (the author's `AV`). */
export const faceOf = raw.AV as unknown as (name: string) => string;

const help = raw.HELP as unknown as Record<Topic, () => string>;
/** Explanation HTML for a topic. Trusted repo content; render only through <Html>. */
export const helpHtml = (topic: Topic): string => help[topic]();
/** The lesson's cards, with the ids of `LESSON_PARTS` for the jump links. Trusted repo content. */
export const lessonHtml = raw.lessonHtml as unknown as () => string;
/** The lesson cards' ids, in order. */
export const LESSON_PARTS = ["lr1", "lr2", "lr3", "lr4", "lr5", "lr6", "lr7", "lr8", "lr9", "lr10", "lr11", "lr12"];
