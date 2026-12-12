import type { KitActivity } from "../kit/types";

export type ActivityId = "learn" | "mark" | "split" | "passage" | "who" | "complete" | "isref" | "memory" | "story" | "synonym" | "number" | "join";
export type QuizId = "complete" | "isref" | "synonym" | "number" | "join";

export interface ActivityDef extends KitActivity {
  id: ActivityId;
}

// The lesson, the three parts of the worksheet, then the extra games.
export const ACTIVITIES: ActivityDef[] = [
  { id: "learn", icon: "🔍", bg: "#fff0a8", color: "#f2c94c", scored: false },
  { id: "mark", icon: "🖍️", bg: "#d4f1ff", color: "#6cc4f0", scored: true },
  { id: "split", icon: "✂️", bg: "#eadfff", color: "#a78bfa", scored: true },
  { id: "passage", icon: "📜", bg: "#ffe0cc", color: "#ffa66b", scored: true },
  { id: "who", icon: "👉", bg: "#d4f1ff", color: "#6cc4f0", scored: true },
  { id: "complete", icon: "🧩", bg: "#fff0a8", color: "#f2c94c", scored: true },
  { id: "isref", icon: "🤔", bg: "#ffd9e4", color: "#ff8fae", scored: true },
  { id: "memory", icon: "🧠", bg: "#eadfff", color: "#a78bfa", scored: true },
  { id: "story", icon: "🔁", bg: "#d6f7dc", color: "#6fd18a", scored: true },
  { id: "synonym", icon: "🔄", bg: "#ffe0cc", color: "#ffa66b", scored: true },
  { id: "number", icon: "🔢", bg: "#d4f1ff", color: "#6cc4f0", scored: true },
  { id: "join", icon: "🔗", bg: "#fff0a8", color: "#f2c94c", scored: true },
];
/** The parts of the worksheet. Passing all of them finishes the unit; the games are extra. */
export const PARTS: ActivityId[] = ["mark", "split", "passage"];

/** The unit has no levels: everything is played at level 0. */
export const LEVEL_COUNT = 1;
/** Minimum score (0-100) for an activity to count as passed. */
export const PASS = 70;
/** Questions per round of an extra game. */
export const ROUND = 8;
