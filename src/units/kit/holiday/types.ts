// A holiday unit (יחידת חגים ומועדים): a building whose four floors the author wrote on one
// template for every holiday of the school year. Its pages are data, generated verbatim from her
// site: runs of trusted HTML between the interactive parts. One renderer shows them all.
import type { Field } from "../building/FieldsForm";
import type { PassQuestion } from "../building/PassQuiz";
import type { ChoiceQuestion, ChoiceRow, MultiQuestion } from "../building/Practice";
import type { BuildingActivity } from "../building/types";

/** One part of a floor page, in the author's order. */
export type Block =
  /** Trusted unit HTML. `src="@panel1"` names one of the unit's comic pictures. */
  | { html: string }
  /** An open question with a sample answer: nothing typed is saved. */
  | { c: "reveal"; q: string; a: string }
  /** A worksheet of choices, saved as task `id`. */
  | { c: "choice"; id: string; topic: string; rows: ChoiceRow[]; options: string[] }
  /** A few multiple-choice questions, saved as task `id`. */
  | { c: "mc"; id: string; topic: string; questions: ChoiceQuestion[]; labels: string[] }
  /** "Pick the right ones", saved as task `id`. */
  | { c: "multi"; id: string; topic: string; item: MultiQuestion }
  /** An order game, saved as task `id`. `shown` is the mixed order the author's page shows. */
  | { c: "order"; id: string; topic: string; items: string[]; success: string; fail: string; shown: number[] }
  /** A task played on the play screen: a pass quiz or the writing. */
  | { c: "task"; id: string }
  /** A list to tick off: the ticks stay on the screen. */
  | { c: "checklist"; items: string[] }
  /** A card of the author's (`tag` with `className`) that holds interactive parts. */
  | { c: "group"; tag: "div" | "section"; className: string; blocks: Block[] };

/** A step of a floor (or a part of a step): its blocks, or tabs of its own. */
export interface Step {
  label: string;
  blocks?: Block[];
  subtabs?: { label: string; blocks: Block[] }[];
}

export interface HolidayContent {
  unitId: string;
  /** The unit's picture above the map. */
  picture: { src: string; width: number; height: number };
  /** The comic's pictures by name (`panel1`…). */
  media: Record<string, string>;
  /** Each floor's steps, floor 1 first. Floor 2 ends with its "I finished" button. */
  floors: Step[][];
  /** The four texts of floor 3, shown next to its pass quiz. */
  texts: Block[];
  pass1: PassQuestion[];
  pass3: PassQuestion[];
  /** The parts of floor 4's writing. */
  writing: Field[];
  activities: BuildingActivity[];
}
