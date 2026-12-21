// Typed access to the "punctuation" unit content (Hebrew, grade 4): סימני פיסוק.
// The raw file is a verbatim port; this file is the only place that knows its shapes.
import type { PickStep } from "../../units/kit/PickRound";
import * as raw from "./data.raw";

export const UNIT_ID = "he-punctuation-grade4";
/** Language the unit's teaching content is written in, independent of the UI locale. */
export const CONTENT_LOCALE = "he";
export const CONTENT_DIR = "rtl";

/** What a child's answer is tallied under: the end of a sentence, the comma, direct speech, all the signs. */
export type Topic = "end" | "comma" | "quote" | "all";

/** A question as the author's generators build it: head and body HTML, explanation HTML (trusted repo content). */
export interface RawQuestion {
  head: string;
  body: string;
  opts: string[];
  ans: string;
  after: string;
  one?: number;
  /** The options are punctuation signs. */
  letters?: number;
  /** The monster's sentence, with the wrong sign marked. */
  say?: string;
}
export type QuizId = "miss" | "speech" | "twist" | "situ" | "role" | "sign" | "name" | "shape";

/** Eight passages per level, with `[[sign name|sign name]]` where a sign is chosen. */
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
  /** The wheel's signs; call it before `wheel`, which asks about the same signs. */
  wheelLabels: (level: number) => string[];
  wheel: (level: number) => { g: number; chips: [string, string][]; q: RawQuestion }[];
};

/** A round of the voice director (the kit's choice game, three faces), and the star each right answer wins. */
export const voiceRound = raw.voiceRound as unknown as (level: number) => PickStep[];
export const voicePrizes = raw.voicePrizes as unknown as () => string[];

/** Sewing commas: ten sentences per level, written with their commas. */
export const COMMA_SENTENCES = raw.COM as unknown as string[][];
/** Why the commas of a sentence go where they do (plain text). */
export const commaWhy = raw.cWhy as unknown as (sentence: string) => string;

/** Storm in a paragraph: five paragraphs per level, with `{sign|kind}` where a sign blew away. */
export const STORM = raw.STORM as unknown as { t: string; p: string }[][];
/** The signs of a storm paragraph, in order: the sign and its kind. */
export const stormSlots = raw.stormSlots as unknown as (p: string) => { a: string; k: string }[];
/** A sign's name and colour; `"` (one quotation mark of a pair) is named as the pair. */
export const signName = raw.SNQ as unknown as (sign: string) => string;
export const signColor = raw.CLQ as unknown as (sign: string) => string;
/** Why a kind of place takes its sign (HTML). */
export const kindWhy = raw.whyK as unknown as (kind: string) => string;
/** A sign as the author draws it: a coloured tile (HTML). */
export const signHtml = (sign: string): string => (raw.sg as unknown as (x: string, c: string) => string)(sign, signColor(sign));
/** A reading slot's option ("sign name") drawn as the sign's tile and its name (HTML). */
export const readOptionHtml = raw.rsg as unknown as (option: string) => string;

/** Six pairs per level: a sign and its name, or a sign and its role. */
export const memoryPairs = raw.memoryPairs as unknown as (level: number) => [string, string][];
/** The memory game's score from its number of tries. */
export const memoryScore = raw.memoryScore as unknown as (moves: number) => number;

const help = raw.HELP as unknown as Record<Topic, () => string>;
/** Explanation HTML for a topic. Trusted repo content; render only through <Html>. */
export const helpHtml = (topic: Topic): string => help[topic]();
/** The lesson's cards, with the ids of `LESSON_PARTS` for the jump links. Trusted repo content. */
export const lessonHtml = raw.lessonHtml as unknown as () => string;
/** The lesson cards' ids, in order. */
export const LESSON_PARTS = ["lr1", "lr2", "lr3", "lr4", "lr5", "lr6", "lr7", "lr8", "lr9", "lr10", "lr11", "lr12"];
