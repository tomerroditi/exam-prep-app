// Typed access to the "persons" unit content (Hebrew, grade 4): גופים, זמנים וציווי.
// The raw files are a verbatim port; this file is the only place that knows their shapes.
import * as raw from "./data.raw";
import { HELP as rawHelp, conjTable } from "./help.raw";

export const UNIT_ID = "he-persons-tenses-grade4";
/** Language the unit's teaching content is written in, independent of the UI locale. */
export const CONTENT_LOCALE = "he";
export const CONTENT_DIR = "rtl";

export type Topic = "pron" | "tense" | "conj" | "imp" | "agree" | "read" | "eitan";
/** A tense a verb is conjugated in for every pronoun. The imperative is separate: it has four forms. */
export type Tense = "past" | "pres" | "fut";

/** A personal pronoun: its person (1 speaker, 2 addressed, 3 spoken about) and number (0 singular, 1 plural). */
export interface Pronoun {
  p: string;
  g: 1 | 2 | 3;
  n: 0 | 1;
}
/** A verb's forms. Lists are indexed like `PRON`; the imperative only has the second-person indexes. */
export interface VerbForms {
  past: string[];
  pres: string[];
  /** Present forms where the pronoun fits both genders (אני, אנחנו). */
  presBoth: Record<number, string>;
  fut: string[];
  imp: Record<number, string>;
}
export interface Verb {
  /** Root letters. */
  r: string;
  inf: string;
  /** The rest of the sentence after the verb. */
  o: string;
  f: VerbForms;
}
export interface TenseInfo {
  n: string;
  /** Colour. */
  c: string;
  d: string;
  /** Time words that go with the tense. */
  w: string[];
}

export const PRON = raw.PRON as unknown as Pronoun[];
/** Names of the persons (index 1-3), their grammatical terms, their colours, and the two numbers. */
export const GUF = raw.GUF as unknown as string[];
export const GTERM = raw.GTERM as unknown as string[];
export const GCOL = raw.GCOL as unknown as string[];
export const NUM = raw.NUM as unknown as string[];
export const T = raw.T as unknown as Record<Tense, TenseInfo> & { imp: Omit<TenseInfo, "w"> };
export const VERBS = raw.VERBS as unknown as Verb[];
/** Who an imperative sentence is said to, by pronoun index: a boy, a girl, boys, girls. */
export const NAMES = raw.NAMES as unknown as Record<number, string[]>;
export const ALL_IDX = raw.ALL_IDX as unknown as number[];
/** Pronouns with one present form: without אני and אנחנו, which fit both genders. */
export const PRES_IDX = raw.PRES_IDX as unknown as number[];
/** One passage per level, with `[[answer|distractor|distractor]]` where each verb goes. */
export const READ = raw.READ as unknown as { t: string; p: string; q: { q: string; a: string; d: string[] }[] }[];

const help = rawHelp as unknown as Record<Topic, () => string>;
/** Explanation HTML for a topic. Trusted repo content; render only through <Html>. */
export const helpHtml = (topic: Topic): string => help[topic]();
/** The conjugation table of one verb, as HTML. Trusted repo content. */
export const conjTableHtml = (verb: Verb): string => (conjTable as unknown as (v: Verb) => string)(verb);
