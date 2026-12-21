// Typed access to the "homonyms" unit content (Hebrew, grade 4): מילים הומוגרפיות והומופוניות.
// The raw file is a verbatim port; this file is the only place that knows its shapes.
import * as raw from "./data.raw";

export const UNIT_ID = "he-homonyms-grade4";
/** Language the unit's teaching content is written in, independent of the UI locale. */
export const CONTENT_LOCALE = "he";
export const CONTENT_DIR = "rtl";

/** What a child's answer is tallied under: reading a homograph, spelling a homophone, telling the two apart. */
export type Topic = "hg" | "hp" | "kind";

/** A question as the author's generators build it: head and body HTML, explanation HTML (trusted repo content). */
export interface RawQuestion {
  head: string;
  body: string;
  opts: string[];
  ans: string;
  after: string;
  one?: number;
  /** The monster's sentence, with the mistake marked. */
  say?: string;
}
export type QuizId = "mean" | "twin" | "twinP" | "write" | "kind" | "nm" | "gw";

/** One step of the doors or the mailboxes: the sentence (HTML), two doors or boxes, and the explanation. */
export interface PickStep {
  cls: "doors" | "boxes";
  top: string;
  opts: { ok: boolean; html: string }[];
  after: string;
}

/** Four passages per level, with `[[answer|distractor]]` where a word is chosen. */
export const READ = raw.READ as unknown as { t: string; p: string; q: { q: string; a: string; d: string[] }[] }[][];

/** The author's question generators, one per quiz, plus the monster's and the race's questions. */
export const GEN = raw.GEN as unknown as Record<QuizId, (level: number) => RawQuestion[]> & {
  fix: (level: number, count: number) => RawQuestion[];
  race: (level: number, count: number) => RawQuestion[];
};
/** The wheel that asks how a homograph is read, and the one that asks what a homophone means. */
export type WheelKind = "wheel" | "wheelP";
/** The author's content for the five shared games. */
export const GAME = raw.GAME as unknown as {
  mons: [string, string, string];
  /** The escape room's four locks: the quiz each draws from, and its topic. */
  locks: [QuizId, Topic][];
  fish: (level: number) => { title: string; goal: string; how: string; help: string; list: { w: string; ok: boolean; lab: string }[] }[];
  /** The wheel's words; call it before `wheel`, which asks about the same words. */
  wheelLabels: (level: number, kind: WheelKind) => string[];
  wheel: (level: number, kind: WheelKind) => { g: number; chips: [string, string][]; q: RawQuestion }[];
};

/** A round of the doors (which reading) and of the mailboxes (which spelling). */
export const doorsRound = raw.doorsRound as unknown as (level: number) => PickStep[];
export const mailRound = raw.mailRound as unknown as (level: number) => PickStep[];
/** The treasures behind the right doors, in a new order each round. */
export const doorsPrizes = raw.doorsPrizes as unknown as () => string[];
/** Six pairs of words that sound the same. */
export const memoryPairs = raw.memoryPairs as unknown as (level: number) => [string, string][];
/** The memory game's score from its number of tries. */
export const memoryScore = raw.memoryScore as unknown as (moves: number) => number;

const help = raw.HELP as unknown as Record<Topic, () => string>;
/** Explanation HTML for a topic. Trusted repo content; render only through <Html>. */
export const helpHtml = (topic: Topic): string => help[topic]();
/** A lesson's cards (`learnG` homographs, `learnP` homophones), with ids lr1… for the jump links. Trusted repo content. */
export const lessonHtml = raw.lessonHtml as unknown as (lesson: "learnG" | "learnP") => string;
