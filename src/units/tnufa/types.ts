// The Tnufa exam bank (מאגר מבחני תנופה): twelve practice exams in the shape of the national
// Tnufa reading test, a timed simulation, a language section per exam and a practice plan. Every
// text and question is the author's; the shapes below are those of her site.

/** A question's points when it is checked: all of them, or part by the author's rubric. */
interface ItemBase {
  /** The question's number on the exam ("8א"): its key in the score sheet. */
  n: string;
  worth: number;
  q: string;
}
/** One answer of a few. */
export interface McItem extends ItemBase {
  kind: "mc";
  options: string[];
  correct: number;
  hint?: string;
}
/** Two (or more) answers of a few: half the points for a part of them on the second try. */
export interface MultiItem extends ItemBase {
  kind: "multi";
  options: string[];
  correct: number[];
}
/** A passage with gaps; each gap accepts any of its answers. */
export interface FillItem extends ItemBase {
  kind: "fill";
  rubric: number[];
  before: string[];
  answers: string[][];
}
/** A table: for each row the child picks its line from a list that has extra lines. */
export interface TableItem extends ItemBase {
  kind: "table";
  rubric: number[];
  rows: string[];
  list: string[];
  answers: string[];
}
/** Events to number in the order they happened: `order[i]` is the place of `items[i]`. */
export interface OrderItem extends ItemBase {
  kind: "order";
  rubric: number[];
  items: string[];
  order: number[];
}
/** An open question, checked in the browser for its key points; the text is never saved. */
export interface OpenItem extends ItemBase {
  kind: "open";
  rubric: number[];
  points: { label: string; any: string[] }[];
  model: string;
}
export type Item = McItem | MultiItem | FillItem | TableItem | OrderItem | OpenItem;
/** A language question of the separate language section. */
export type LashonItem = McItem & { area: string; src: TextKey };

export type TextKey = "comic" | "ad" | "article" | "story";

export interface ComicPanel {
  scene: string;
  /** The picture's name in the unit's media. */
  img: string;
  bubbles: { who: string; text: string }[];
}
export interface Ad {
  kicker: string;
  title: string;
  sub: string;
  when: string;
  where: string;
  items: string[];
  rows: { k: string; v: string }[];
  foot: string;
}
export interface Paragraphs {
  title: string;
  paragraphs: string[];
  panel?: { title: string; text: string };
}

export interface Section {
  key: TextKey;
  label: string;
  items: Item[];
}

export interface Exam {
  n: number;
  title: string;
  topic: string;
  comic?: { title: string; panels: ComicPanel[] };
  ad: Ad;
  article: Paragraphs;
  story: Paragraphs;
  sections: Section[];
  /** The strategy each question practises, by its number. */
  strategy: Record<string, string>;
}

export interface Strategy {
  key: string;
  name: string;
  tip: string;
}
export interface LashonArea {
  key: string;
  name: string;
  tip: string;
}
export interface PlanWeek {
  label: string;
  title: string;
  aim: string;
  lesson: string[];
  home: string;
  check: string;
}
