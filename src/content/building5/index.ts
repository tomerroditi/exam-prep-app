// Typed access to building 5 (בניין 5: מטיילים עם יורם טהרלב), Hebrew, grade 4.
// The raw files are a verbatim port; this file is the only place that knows their shapes.
import type { RevealItem } from "../../units/kit/building/types";
import { withChecks } from "../../units/kit/building/withChecks";
import * as checks from "./checks";
import * as raw from "./data.raw";
import * as lessons from "./lessons.raw";
import * as slides from "./slides.raw";
import buildingPicture from "./media/building.webp";
import worksheetPdf from "./media/daf-avoda.pdf";
import journalPicture from "./media/yoman-masa.webp";
import timelinePdf from "./media/tzir-zman.pdf";
import nounsVideo from "./media/b5-nouns.mp4";
import nounsPoster from "./media/b5-nouns.jpg";

export const UNIT_ID = "he-building5-grade4";
/** Language the unit's teaching content is written in, independent of the UI locale. */
export const CONTENT_LOCALE = "he";
export const CONTENT_DIR = "rtl";

/** What an answer practises: what is tallied and reported to the teacher. */
export type Topic = "noun" | "gender" | "plural" | "concrete" | "proper" | "context" | "detail" | "reference" | "rhyme" | "verb" | "absurd" | "journal" | "sequence";

/** A multiple-choice question of a pass quiz: `correct` is the index of the right option. */
export interface PassQuestion {
  q: string;
  options: string[];
  correct: number;
  topic: Topic;
}
export interface Stanza {
  kind: "verse" | "chorus";
  label: string;
  lines: string[];
}
/** A question with a sample answer the child compares their own with. Nothing typed is saved. */
export type Reveal = RevealItem;
export interface Strategy {
  title: string;
  tint: string;
  body: string;
  /** Trusted unit HTML: the example with the author's colour markers. */
  example: string;
}
export interface Video {
  label: string;
  /** The YouTube id: opened through youtube-nocookie.com only. */
  youtubeId: string;
  /** The emoji on the video's button, as on the author's site. */
  emoji: string;
}

// The topic of each pass-quiz question, in order. The questions themselves are the author's.
const LASHON_TOPICS: Topic[] = ["noun", "noun", "noun", "gender", "gender", "concrete", "concrete", "context", "proper", "noun"];
const SHIR_TOPICS: Topic[] = ["detail", "detail", "reference", "reference", "rhyme", "rhyme", "verb", "detail", "detail", "absurd"];
const withTopics = (qs: { q: string; options: string[]; correct: number }[], topics: Topic[]): PassQuestion[] => qs.map((q, i) => ({ ...q, topic: topics[i] }));

export const PASS_LASHON = withTopics(raw.TEST_LASHON, LASHON_TOPICS);
export const PASS_SHIR = withTopics(raw.TEST_SHIR, SHIR_TOPICS);

/** Floor 1, step 2: tap the nouns among 15 words. */
export const NOUN_WORDS = raw.NOUN_WORDS as { word: string; noun: boolean }[];
/** Worksheet 1: each word is a masculine noun, a feminine noun, or not a noun. */
export const WS_GENDER = raw.WS_EX1 as { word: string; correct: string }[];
export const WS_GENDER_OPTIONS = ["זכר", "נקבה", "לא שם עצם"];
/** Worksheet 2: type the plural and choose the gender. */
export const WS_PLURAL = raw.WS_EX2 as { word: string; plural: string; gender: string }[];
export const GENDERS = ["זכר", "נקבה"];
/** Worksheet 3: concrete or abstract. */
export const WS_CONCRETE = raw.WS_EX3 as { word: string; correct: string }[];
export const WS_CONCRETE_OPTIONS = ["מוחשי", "מופשט"];
/** Worksheet 4: the passage, word by word, and whether each word is a noun. */
export const WS_PASSAGE = raw.WS_PASSAGE as { t: string; noun: boolean }[];
/** At least this many words must be marked before checking, as on the worksheet. */
export const WS_PASSAGE_MIN = 12;
export const PASSAGE_HINT: Reveal = lessons.PASSAGE_HINT;
/** Worksheet 5: is the marked word a noun in this sentence? */
export const WS_CONTEXT = raw.WS_EX5 as { sentence: string; marked: string; correct: string }[];
export const YES_NO = ["כן", "לא"];

export const LYRICS = raw.LYRICS as Stanza[];
export const STANZA_EXPLAINER = raw.STANZA_EXPLAINER;

export const STRATEGIES = lessons.STRATEGIES as Strategy[];
export const REFERENT_TEXT = lessons.REFERENT_TEXT;
export const REFERENT_REVEALS: Reveal[] = withChecks(lessons.REFERENT_REVEALS, checks.REFERENT_CHECKS);
export const SONG_REVEALS: Reveal[] = withChecks(lessons.SONG_REVEALS, checks.SONG_CHECKS);
export const RHYME_REVEAL: Reveal = { ...lessons.RHYME_REVEAL, check: checks.RHYME_CHECK };
/**
 * Puts each part of a lesson that starts with `tag` in a pastel card of its own, as the author's
 * design asks ("every concept in its own pastel card"). The words are untouched.
 */
function asCards(html: string, tag: "h3" | "h4", tints: string[]): string {
  let n = 0;
  return html
    .split(new RegExp(`(?=<${tag}>)`))
    .map((part) => (part.trimStart().startsWith(`<${tag}>`) ? `<section class="b5-ecard ${tints[n++ % tints.length]}">${part}</section>` : part))
    .join("");
}
/** Lesson pages as HTML (trusted unit content). */
export const FLOOR1_LESSON_HTML = asCards(lessons.FLOOR1_LESSON, "h3", ["blue", "yellow", "purple", "peach", "green", "pink", "teal", "blue"]);
export const FLOOR3_LESSON_HTML = asCards(lessons.FLOOR3_LESSON, "h4", ["purple", "teal"]);
export const RHYME_LESSON_HTML = asCards(lessons.RHYME_LESSON, "h4", ["yellow"]);

/** The travel journal: every part but the name and the place needs a few words. */
export const JOURNAL_FIELDS = raw.YOMAN_FIELDS.map((f) => ({ ...f, minWords: f.key === "name" || f.key === "place" ? undefined : 3, about: checks.JOURNAL_ABOUT[f.key] }));
export const GROUP_ROLES = raw.GROUP_ROLES as { emoji: string; name: string; desc: string }[];
export const GROUP_STEPS = raw.GROUP_STEPS as string[];
export const SENTENCE_STARTERS = raw.SENTENCE_STARTERS as string[];
export const GROUP_CHECKLIST = raw.GROUP_CHECKLIST as string[];
export const GROUP_RUBRIC = raw.GROUP_RUBRIC as { what: string; ok: string; good: string; great: string }[];

/** The YouTube id in a youtube.com or youtu.be link. */
export function youtubeId(href: string): string {
  const u = new URL(href);
  return u.hostname === "youtu.be" ? u.pathname.slice(1) : (u.searchParams.get("v") ?? "");
}
const video = (v: { label: string; href: string }, emoji: string): Video => ({ label: v.label, youtubeId: youtubeId(v.href), emoji });
export const SONG_VIDEO = video(raw.VIDEOS.song, "▶️");
export const RHYME_VIDEOS = [video(raw.VIDEOS.rhymeMain, "🎤"), video(raw.VIDEOS.rhymeKids, "✍️")];

/** Same plural, ignoring spaces around it and Hebrew vowel marks, as on the author's worksheet. */
export const samePlural = (typed: string, plural: string) => typed.trim().replace(/[\u0591-\u05C7]/g, "") === plural;

/** The author's presentation, one slide of trusted HTML per entry. */
export const SLIDES = slides.SLIDES;

/** Floor 2: Yoram Taharlev's life, from Lior Shaham's worksheet (© Lior Shaham). */
export const TIMELINE = raw.TIMELINE as { event: string; year: number }[];
/** The order the events are shown in: indexes into TIMELINE. */
export const TIMELINE_SHOWN = raw.TIMELINE_SHOWN as number[];

/**
 * The author's printables and pictures, served with the unit's pages (downloaded only when shown
 * or opened). They move to R2 once media is served from there (docs/overview.md).
 */
export const MEDIA = {
  /** The building illustration on the map. © Almog Ezra. */
  building: buildingPicture,
  /** Floor 1's worksheet, to print. © Almog Ezra. */
  worksheet: worksheetPdf,
  /** Floor 4's travel journal page, A4, to print. © Almog Ezra. */
  journal: journalPicture,
  /** Floor 2's timeline sheet, to cut and paste. © Lior Shaham. */
  timeline: timelinePdf,
};

/** The author's own short videos (© Almog Ezra), served with the unit's pages like its other media: downloaded only when a child taps play. */
export const NOUNS_VIDEO = { src: nounsVideo, poster: nounsPoster, length: "3:16" };
