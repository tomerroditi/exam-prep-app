// The author's five shared games (monster, fishing, race, wheel, escape room). They are the same
// games in the referents, persons, connectives and roots units; each unit hands them its own questions.
import type { Question } from "../types";

/** A monster question: what the monster says, with the mistake marked (`.bad-w`), as HTML. */
export type MonsterQuestion = Question & { say: string };

/** One fish in the pond. */
export interface Fish {
  w: string;
  /** The fish belongs to the round's group: catch it. */
  ok: boolean;
  /** What the fish's word is, shown when it was caught by mistake. */
  lab: string;
}

/** One round of the fishing game. `goal` and `how` are HTML (trusted unit content). */
export interface FishRound {
  title: string;
  goal: string;
  how: string;
  /** The topic the round's reminder explains. */
  help: string;
  list: Fish[];
}

/** One spin of the wheel: where it stops, the chips it shows, and the question. Chips are [text, colour]. */
export interface WheelSpin {
  g: number;
  chips: [string, string][];
  q: Question;
}

/** A unit's content for the five games. */
export interface ArcadeConfig {
  /** The monster's name at each level. */
  monsters: [string, string, string];
  fix: (level: number, count: number) => MonsterQuestion[];
  race: (level: number, count: number) => Question[];
  fish: (level: number) => FishRound[];
  /** The wheel's segments, the same at every level or chosen per level (read before `wheel`). */
  wheelLabels: string[] | ((level: number) => string[]);
  wheel: (level: number) => WheelSpin[];
  /** The four locks of the escape room: each draws its questions from one of the unit's quizzes. */
  locks: [(level: number) => Question[], (level: number) => Question[], (level: number) => Question[], (level: number) => Question[]];
}

export type ArcadeId = "monster" | "fishing" | "race" | "wheel" | "escape";
export const ARCADE_IDS: ArcadeId[] = ["monster", "fishing", "race", "wheel", "escape"];
export const isArcadeId = (id: string): id is ArcadeId => (ARCADE_IDS as string[]).includes(id);
