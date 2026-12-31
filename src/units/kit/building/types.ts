// A building (בניין למידה): a unit whose levels are four floors, as in the author's design spec
// "מפרט בניין הקומות, תבנית לבניין חדש". Each floor has its own steps and tasks, and one gate
// task per floor opens the next. The screens and widgets every building shares are here; a
// building brings its content, its floor pages and its strings.
import type { ComponentType } from "react";
import type { Session } from "../../../data";
import type { KitActivity, UnitKit } from "../types";
import type { AnswerCheck } from "./answerCheck";

export interface BuildingActivity extends KitActivity {
  /** The floor (level) the task belongs to. It is played only there. */
  floor: number;
}

export interface Stanza {
  kind: "verse" | "chorus";
  label: string;
  lines: string[];
}

/** A question with a sample answer the child compares their own with. Nothing typed is saved. */
export interface RevealItem {
  q: string;
  a: string;
  /** How the app checks what the child wrote. Without it the child only compares with the sample. */
  check?: AnswerCheck;
}

/** A video, shown as a big button that opens it in a new window. */
export interface Video {
  label: string;
  /** The YouTube id: opened through youtube-nocookie.com only. */
  youtubeId: string;
  /** The emoji on the video's button, as on the author's site. */
  emoji: string;
}

export interface FloorProps {
  session: Session;
  base: string;
  /** The child has finished this floor already. */
  done: boolean;
}

export interface BuildingDef {
  /** The building's kit: its id, strings, rules and tasks. */
  kit: UnitKit;
  activities: BuildingActivity[];
  /** One page per floor, floor 1 first. */
  floors: ComponentType<FloorProps>[];
  /** The author's first picture of the building. Not shown: every building is drawn as the book building (`src/art/`). */
  picture: { src: string; width: number; height: number };
  /** The building's song, when it has one. */
  lyrics?: { stanzas: Stanza[]; explainer: string };
}
