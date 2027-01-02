// A reading sheet: questions on a text, checked in the browser by the author's rubric. Pure: no
// React. What a child types is never saved; only the points are.
import { checkAnswer, wordCount } from "../kit/building/answerCheck";

/** A part answered by choosing: an option, a place in an order, true or false. */
export interface ChoicePart {
  label?: string;
  worth: number;
  options: string[];
  correct: number;
}
/** A part answered in the child's own words. */
export interface TextPart {
  label?: string;
  worth: number;
  /** What the rubric gives points for, and the words that show it. A word may end in * for any ending. */
  ideas?: { words: string[]; worth: number }[];
  /** Fewer different words than this is not an answer yet. */
  minWords?: number;
  /** Answers the rubric gives no points for: they are in the text already. */
  not?: string[];
  /** The rubric's answer, shown when the question is closed. */
  sample: string;
}
export type SheetPart = ChoicePart | TextPart;

export interface SheetItem {
  /** Trusted unit HTML: the author's wording with her bold words. */
  q: string;
  quote?: string;
  /** What is asked after the quote. */
  ask?: string;
  topic: string;
  /** How the parts are laid out. A table's typed cell is the first or the second of its row. */
  layout: "options" | "order" | "trueFalse" | "table" | "open";
  head?: [string, string];
  /** For a table: which column each row's label is in. */
  given?: ("first" | "second")[];
  parts: SheetPart[];
}

export const isChoice = (p: SheetPart): p is ChoicePart => "options" in p;
const names = (text: string, words: string[]) => checkAnswer(text, { ideas: [words] }) === "right";

/** The points one part gets. `earlier` are the parts before it: the same answer twice counts once. */
export function scorePart(part: SheetPart, value: string, earlier: string[] = []): number {
  if (isChoice(part)) return value === String(part.correct) ? part.worth : 0;
  if (wordCount(value) < (part.minWords ?? 0)) return 0;
  if (part.not && names(value, part.not)) return 0;
  if (earlier.some((e) => e.trim() === value.trim())) return 0;
  return part.ideas ? part.ideas.reduce((sum, idea) => sum + (names(value, idea.words) ? idea.worth : 0), 0) : part.worth;
}

export const scoreItem = (item: SheetItem, values: string[]): number[] => item.parts.map((p, i) => scorePart(p, values[i] ?? "", values.slice(0, i)));
export const worthOf = (item: SheetItem) => item.parts.reduce((sum, p) => sum + p.worth, 0);
export const answerOf = (part: SheetPart) => (isChoice(part) ? part.options[part.correct] : part.sample);
