// Typed access to the "nouns" unit content (Hebrew, grade 4).
// The raw pools are a verbatim port; this file is the only place that knows their tuple shapes.
import * as raw from "./pools.raw";
import { HELP as rawHelp } from "./help.raw";

export const UNIT_ID = "he-nouns-grade4";
/** Language the unit's teaching content is written in, independent of the UI locale. */
export const CONTENT_LOCALE = "he";
export const CONTENT_DIR = "rtl";

export type Topic = "noun" | "kind" | "gender" | "number" | "agree" | "find";
/** Why a distractor is not a noun: verb, adjective, other (adverb etc.). */
export type NonNounKind = "v" | "a" | "o";
export type NonNoun = [word: string, kind: NonNounKind];
export interface NounPool {
  n: string[];
  x: NonNoun[];
}
export type Gender = "ז" | "נ";

export const BAL = raw.BAL as unknown as NounPool[];
export const MOLE = raw.MOLE as unknown as NounPool[];
export const ISN = raw.ISN as unknown as NounPool[];
export const WHY = raw.WHY as unknown as Record<NonNounKind, string>;
export const CTX = raw.CTX as unknown as [sentence: string, isNoun: 0 | 1, why: string][];
export const GEN_L = raw.GEN_L as unknown as [word: string, gender: Gender, extra?: 1 | string][][];
export const PL = raw.PL as unknown as [singular: string, plural: string, d1: string, d2: string, note?: string][][];
export const PL_NOTE = raw.PL_NOTE as unknown as string[];
export const MEM = raw.MEM as unknown as [singular: string, plural: string][][];
export const KIND = raw.KIND as unknown as [word: string, kind: string, descriptor?: string][][];
export const KIND_OPTS = raw.KIND_OPTS as unknown as string[][];
export const KIND_HEAD = raw.KIND_HEAD as unknown as string[];
export const FILL = raw.FILL as unknown as [sentence: string, answer: string, distractors: string[]][][];
export const PASSAGES = raw.PASSAGES as unknown as { t: string; p: string }[][];
export const MCFG = raw.MCFG as unknown as { stay: number; gap: number; n: number; max: number }[];
export const SORT = raw.SORT as unknown as {
  b: [name: string, emoji: string, bg: string, color: string][];
  w: [word: string, basket: number][];
}[];
export const SORT_WHY = raw.SORT_WHY as unknown as string[][];

const help = rawHelp as unknown as Record<Topic, (noKinds?: boolean) => string>;
/** Explanation HTML for a topic. Trusted repo content; render only through <Html>. */
export function helpHtml(topic: Topic, opts: { noKinds?: boolean } = {}): string {
  if (topic === "find") return help.find() + (opts.noKinds ? "" : help.noun());
  return help[topic](opts.noKinds);
}
export function lessonHtml(topic: Topic): string {
  return help[topic](topic === "kind");
}
