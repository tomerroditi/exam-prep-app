import type { Category } from "../../content/connectives";
import type { KitActivity } from "../kit/types";

export type ActivityId = "learn" | "fill" | "classify" | "relation" | "tf" | "read";
export type QuizId = "fill" | "classify" | "relation" | "tf";

export interface ActivityDef extends KitActivity {
  id: ActivityId;
  topic?: Category;
}

export const ACTIVITIES: ActivityDef[] = [
  { id: "learn", icon: "📖", bg: "#fff0a8", color: "#f2c94c", scored: false },
  { id: "fill", icon: "✏️", bg: "#d4f1ff", color: "#6cc4f0", scored: true },
  { id: "classify", icon: "🧺", bg: "#eadfff", color: "#a78bfa", scored: true },
  { id: "relation", icon: "🔗", bg: "#ffe0cc", color: "#ffa66b", scored: true },
  { id: "tf", icon: "👍", bg: "#ffd9e4", color: "#ff8fae", scored: true },
  { id: "read", icon: "🦋", bg: "#d6f7dc", color: "#6fd18a", scored: true },
];
export const SCORED = ACTIVITIES.filter((a) => a.scored);

export const LEVEL_COUNT = 3;
/** Minimum score (0-100) for an activity to count as passed. */
export const PASS = 70;
/** Distinct passed activities needed to open the next level. */
export const NEED = 3;
/** Questions per quiz round. */
export const ROUND = 8;
/** Words per round of "which group?". */
export const CLASSIFY_ROUND = 10;
