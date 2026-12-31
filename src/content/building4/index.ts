// Typed access to building 4 (בניין למידה 4: היכרות עם יורם טהרלב), Hebrew, grade 4.
// The raw files are a verbatim port; this file is the only place that knows their shapes.
import type { Field } from "../../units/kit/building/FieldsForm";
import type { PassQuestion } from "../../units/kit/building/PassQuiz";
import type { RevealItem, Stanza, Video } from "../../units/kit/building/types";
import { withChecks } from "../../units/kit/building/withChecks";
import * as checks from "./checks";
import * as raw from "./data.raw";
import * as lessons from "./lessons.raw";
import bird01 from "./media/birds/b4-bird-01.webp";
import bird02 from "./media/birds/b4-bird-02.webp";
import bird03 from "./media/birds/b4-bird-03.webp";
import bird04 from "./media/birds/b4-bird-04.webp";
import bird05 from "./media/birds/b4-bird-05.webp";
import bird06 from "./media/birds/b4-bird-06.webp";
import bird07 from "./media/birds/b4-bird-07.webp";
import bird08 from "./media/birds/b4-bird-08.webp";
import bird09 from "./media/birds/b4-bird-09.webp";
import bird10 from "./media/birds/b4-bird-10.webp";
import bird11 from "./media/birds/b4-bird-11.webp";
import bird12 from "./media/birds/b4-bird-12.webp";
import buildingPicture from "./media/building.webp";
import researchPdf from "./media/daf-heker.pdf";
import songCardsPdf from "./media/kartisiyot-shir.pdf";
import aboutMePicture from "./media/odotay.webp";
import referentsVideo from "./media/b4-referents.mp4";
import referentsPoster from "./media/b4-referents.jpg";
import personificationVideo from "./media/b4-personification.mp4";
import personificationPoster from "./media/b4-personification.jpg";

export const UNIT_ID = "he-building4-grade4";
/** Language the unit's teaching content is written in, independent of the UI locale. */
export const CONTENT_LOCALE = "he";
export const CONTENT_DIR = "rtl";

/** What an answer practises: what is tallied and reported to the teacher. */
export type Topic = "referent" | "possessive" | "demonstrative" | "synonym" | "number" | "agreement" | "detail" | "personification" | "story";

// The topic of each pass-quiz question, in order. The questions themselves are the author's.
const LASHON_TOPICS: Topic[] = ["referent", "referent", "possessive", "possessive", "demonstrative", "synonym", "number", "agreement", "referent", "referent"];
const SHIR_TOPICS: Topic[] = ["detail", "detail", "detail", "personification", "personification", "referent", "referent", "detail", "synonym", "synonym"];
const withTopics = (qs: { q: string; options: string[]; correct: number }[], topics: Topic[]): PassQuestion[] => qs.map((q, i) => ({ ...q, topic: topics[i] }));

export const PASS_LASHON = withTopics(raw.TEST_LASHON, LASHON_TOPICS);
export const PASS_SHIR = withTopics(raw.TEST_SHIR, SHIR_TOPICS);

/** Floor 1, part A: mark the referents in each sentence. */
export const WS_A = raw.WS_A as { sentence: string; targets: string[] }[];
/** Floor 1, part B: write the bold word as two words. */
export const WS_B = raw.WS_B as { word: string; hint: string; answer: string }[];
/** Floor 1, part C: the Palmach passage and what each word refers to. */
export const WS_C_PASSAGE = raw.WS_C_PASSAGE;
export const WS_C: RevealItem[] = withChecks(raw.WS_C, checks.WS_C_CHECKS);
export const EXTEND_A: RevealItem = { ...lessons.EXTEND_A, check: checks.EXTEND_A_CHECK };
export const EXTEND_C: RevealItem = { ...lessons.EXTEND_C, check: checks.EXTEND_C_CHECK };

/** Same answer, ignoring extra spaces and Hebrew vowel marks, as on the author's worksheet. */
export const sameAnswer = (typed: string, answer: string) => {
  const norm = (s: string) => s.trim().replace(/\s+/g, " ").replace(/[\u0591-\u05C7]/g, "");
  return norm(typed) === norm(answer);
};

/** The words of a sentence, each with its punctuation-free form for checking. */
export const words = (sentence: string) => sentence.split(/\s+/).map((w) => ({ w, clean: w.replace(/[,.!?:;״"]/g, "") }));
/**
 * The word is one of the sentence's referents. A referent may carry a one-letter prefix in the
 * sentence: the author lists "חדרו" for "בכניסה לחדרו".
 */
export const isTarget = (clean: string, targets: string[]) => targets.some((t) => clean === t || (clean.length === t.length + 1 && clean.endsWith(t) && "ובכלמשה".includes(clean[0])));

export const LYRICS = raw.LYRICS as Stanza[];
export const STANZA_EXPLAINER = raw.STANZA_EXPLAINER;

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
/** Lesson parts as HTML (trusted unit content). */
export const FLOOR1_LESSON_HTML = asCards(lessons.FLOOR1_LESSON, "h3", ["blue", "yellow", "purple", "peach", "green", "pink"]);
export const MARKERS_HTML = asCards(lessons.MARKERS, "h4", ["peach", "green"]);
export const STRATEGY_HTML = asCards(lessons.STRATEGY, "h4", ["yellow", "blue"]);
export const Q1_PARTS_HTML = lessons.Q1_PARTS;
export const Q2_PARTS_HTML = lessons.Q2_PARTS;
export const KETA_TAHARLEV = raw.KETA_TAHARLEV;
export const PERSONIFICATION_REVEAL: RevealItem = { ...lessons.PERSONIFICATION_REVEAL, check: checks.PERSONIFICATION_CHECK };
export const Q1_REVEALS: RevealItem[] = withChecks(lessons.Q1_REVEALS, checks.Q1_CHECKS);
export const Q2_REVEALS: RevealItem[] = withChecks(lessons.Q2_REVEALS, checks.Q2_CHECKS);

/** Floor 3: questions on the song, and the simpler version (ש׳) the teacher may send a child to. */
export const SONG_REVEALS: RevealItem[] = withChecks(raw.SHIR_QUESTIONS, checks.SONG_CHECKS);
export const SONG_REVEALS_EASY: RevealItem[] = withChecks(raw.SHIR_QUESTIONS_EASY, checks.SONG_EASY_CHECKS);

/** Floor 3: the song sung by the Parvarim, on YouTube. */
export const SONG_VIDEO: Video = { label: "לחצו לשמיעת השיר", youtubeId: "H727v73rdBA", emoji: "🎧" };

/** Floor 4. */
const BIRD_SHEETS = [bird01, bird02, bird03, bird04, bird05, bird06, bird07, bird08, bird09, bird10, bird11, bird12];
/** Each bird with its own page of the research sheets, in the order of the pages. © Lior Shaham. */
export const BIRDS = (raw.BIRDS as string[]).map((name, i) => ({ name, sheet: BIRD_SHEETS[i] }));
export const RESEARCH_ROLES = raw.RESEARCH_ROLES as { emoji: string; name: string; desc: string }[];
export const STORY_STRUCTURE = raw.STORY_STRUCTURE as { title: string; body: string }[];
export const PEER_RUBRIC = raw.PEER_RUBRIC as string[];
export const PEER_FEEDBACK = raw.PEER_FEEDBACK as string[];
/** How much a part of the story needs before it counts: enough for a sentence or two. */
const STORY_MIN: Record<string, number> = { opening: 6, body: 10, ending: 6 };
export const STORY_FIELDS: Field[] = raw.YOMAN_FIELDS.map((f) => ({ ...f, minWords: STORY_MIN[f.key], about: checks.STORY_ABOUT[f.key], oneOf: f.key === "bird" ? raw.BIRDS : undefined }));

/**
 * The building's printables and pictures, served with the unit's pages (downloaded only when
 * shown or opened). They move to R2 once media is served from there (docs/overview.md).
 */
export const MEDIA = {
  /** The building illustration on the map. © Almog Ezra. */
  building: buildingPicture,
  /** Floor 3, step 0: the "about me" card on Yoram Taharlev, to cut and paste. © Lior Shaham. */
  aboutMe: aboutMePicture,
  /** Floor 3: the task cards on the song, in two levels. © Lior Shaham. */
  songCards: songCardsPdf,
  /** Floor 4: the research sheets, one per migrating bird. © Lior Shaham. */
  research: researchPdf,
};

/** The author's own short videos (© Almog Ezra), served with the unit's pages like its other media: downloaded only when a child taps play. */
export const REFERENTS_VIDEO = { src: referentsVideo, poster: referentsPoster, length: "3:42" };
export const PERSONIFICATION_VIDEO = { src: personificationVideo, poster: personificationPoster, length: "1:55" };
