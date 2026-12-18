// Typed access to the Hanukkah building (בניין חנוכה — יחידת חגים), Hebrew, grade 4.
// The raw files are a verbatim port; this file is the only place that knows their shapes.
import type { Field } from "../../units/kit/building/FieldsForm";
import type { PassQuestion } from "../../units/kit/building/PassQuiz";
import type { ChoiceQuestion, ChoiceRow, MultiQuestion } from "../../units/kit/building/Practice";
import type { RevealItem } from "../../units/kit/building/types";
import * as raw from "./data.raw";
import * as lessons from "./lessons.raw";
import buildingPicture from "./media/building.webp";
import comic1 from "./media/comic-1.webp";
import comic2 from "./media/comic-2.webp";
import comic3 from "./media/comic-3.webp";
import comic4 from "./media/comic-4.webp";

export const UNIT_ID = "he-hanukkah-grade4";
/** Language the unit's teaching content is written in, independent of the UI locale. */
export const CONTENT_LOCALE = "he";
export const CONTENT_DIR = "rtl";

/** What an answer practises: what is tallied and reported to the teacher. */
export type Topic = "verb" | "tense" | "imperative" | "person" | "root" | "sequence" | "comic" | "ad" | "article" | "story" | "writing";

// The topic of each pass-quiz question, in order. The questions themselves are the author's.
const LASHON_TOPICS: Topic[] = ["verb", "verb", "verb", "tense", "tense", "tense", "root", "imperative", "person", "person"];
const SHIR_TOPICS: Topic[] = ["ad", "ad", "comic", "comic", "article", "article", "article", "story", "story", "story"];
const withTopics = (qs: ChoiceQuestion[], topics: Topic[]): PassQuestion[] => qs.map((q, i) => ({ ...q, topic: topics[i] }));

export const PASS_LASHON = withTopics(raw.TEST_LASHON, LASHON_TOPICS);
export const PASS_SHIR = withTopics(raw.TEST_SHIR, SHIR_TOPICS);

/** Floor 1 practice: verb or not, the tense, the tense with the imperative, and the person. */
export const VERB_FIND: ChoiceRow[] = raw.VERB_FIND;
export const VERB_TENSE: ChoiceRow[] = raw.VERB_TENSE;
export const VERB_IMPERATIVE: ChoiceRow[] = raw.VERB_IMPERATIVE;
export const VERB_PERSON: ChoiceQuestion[] = raw.VERB_PERSON;

/**
 * Puts each part of a lesson that starts with `tag` in a pastel card of its own, as the author's
 * design asks ("every concept in its own pastel card"). The words are untouched.
 */
function asCards(html: string, tag: "h3", tints: string[]): string {
  let n = 0;
  return html
    .split(new RegExp(`(?=<${tag}>)`))
    .map((part) => (part.trimStart().startsWith(`<${tag}>`) ? `<section class="b5-ecard ${tints[n++ % tints.length]}">${part}</section>` : part))
    .join("");
}
/** Each strategy in a card of its marker's colour, as on the author's site. */
function strategyCards(html: string, tints: string[]): string {
  let n = 0;
  return html.replace(/<div class="tip">/g, () => `<div class="b5-ecard ${tints[n++ % tints.length]}">`);
}

/** Lesson parts as HTML (trusted unit content). */
export const FLOOR1_LESSON_HTML = asCards(lessons.FLOOR1_LESSON, "h3", ["blue", "yellow", "pink", "purple", "green", "teal", "peach"]);
export const STRATEGIES_HTML = strategyCards(lessons.STRATEGIES, ["peach", "green", "yellow", "pink", "purple", "teal"]);

/** Floor 2 practice: the referents passage, and the order of lighting the candles. */
export const HAFNAYA_PASSAGE = raw.HAFNAYA_PASSAGE;
export const HAFNAYA_QA: RevealItem[] = raw.HAFNAYA_QA;
export const ORDER_STEPS = raw.ORDER_STEPS;
export const ORDER_SUCCESS = raw.ORDER_SUCCESS;
export const ORDER_FAIL = raw.ORDER_FAIL;

/** Floor 3: the four texts. */
export const COMIC_TITLE = raw.COMIC_TITLE;
export const COMIC = raw.COMIC as { scene: string; bubbles: { who: string; text: string }[] }[];
export const AD = raw.AD as { kicker: string; title: string; lead: string; items: string[]; rows: { k: string; v: string }[] };
export const ARTICLE_TITLE = raw.ARTICLE_TITLE;
export const ARTICLE = raw.ARTICLE as string[];
export const ARTICLE_PANEL = raw.ARTICLE_PANEL as { title: string; text: string };
export const STORY_TITLE = raw.STORY_TITLE;
export const STORY = raw.STORY as string[];

/** Floor 3: the questions on the four texts, numbered as on the author's site. */
export const Q_COMIC: ChoiceQuestion[] = raw.Q_COMIC;
export const Q_COMIC_OPEN: RevealItem = raw.Q_COMIC_OPEN;
export const Q_AD: ChoiceQuestion[] = raw.Q_AD;
export const Q_ART_4: ChoiceQuestion[] = raw.Q_ART_4;
export const Q_ARTICLE_MULTI: MultiQuestion = raw.Q_ARTICLE_MULTI;
export const Q_ARTICLE_AGREE: RevealItem = raw.Q_ARTICLE_AGREE;
export const Q_ARTICLE_COMPLETE = raw.Q_ARTICLE_COMPLETE as { q: string; parts: string[]; a: string };
export const Q_ART_7: ChoiceQuestion[] = raw.Q_ART_7;
export const Q_ART_8: ChoiceQuestion[] = raw.Q_ART_8;
export const TABLE_Q = raw.TABLE_Q as { q: string; rows: string[]; column: string; list: string[]; a: string };
export const Q_ARTICLE_CREATIVE: RevealItem = raw.Q_ARTICLE_CREATIVE;
export const Q_STORY_11: RevealItem = raw.Q_STORY_11;
export const Q_STORY_12: ChoiceQuestion[] = raw.Q_STORY_12;
export const Q_STORY_13A: RevealItem = raw.Q_STORY_13A;
export const Q_STORY_13B: RevealItem = raw.Q_STORY_13B;
export const Q_STORY_14: ChoiceQuestion[] = raw.Q_STORY_14;
export const Q_STORY_15: ChoiceQuestion[] = raw.Q_STORY_15;
export const Q_STORY_16: RevealItem = raw.Q_STORY_16;
export const ORDER_STORY = raw.ORDER_STORY;
export const ORDER_STORY_SUCCESS = raw.ORDER_STORY_SUCCESS;
export const ORDER_STORY_FAIL = raw.ORDER_STORY_FAIL;
export const Q_STORY_18: RevealItem = raw.Q_STORY_18;
export const Q_STORY_19: RevealItem = raw.Q_STORY_19;

/** Floor 4: sentence starters, the paragraph's four parts, and the checklist. */
export const STARTERS = raw.STARTERS;
export const KTIVA_FIELDS = raw.KTIVA_FIELDS as Field[];
export const KTIVA_CHECKLIST = raw.KTIVA_CHECKLIST;

/** The building's pictures, served with the unit's pages. © Almog Ezra. */
export const MEDIA = {
  /** The building illustration on the map (the same picture as the author's other buildings). */
  building: buildingPicture,
  /** Floor 3: the four panels of the comic "השמש שנשכח", 800×600. */
  comic: [comic1, comic2, comic3, comic4],
};
