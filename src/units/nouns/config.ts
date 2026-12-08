import type { Topic } from "../../content/nouns";

export type ActivityId =
  | "learn" | "balloons" | "mole" | "sort" | "memory" | "boxes"
  | "isnoun" | "kind" | "gender" | "plural" | "fill" | "find";

export interface ActivityDef {
  id: ActivityId;
  icon: string;
  bg: string;
  color: string;
  /** Counts toward passing a level. */
  scored: boolean;
  wide?: boolean;
  game?: boolean;
  topic?: Topic;
}

export const ACTIVITIES: ActivityDef[] = [
  { id: "learn", icon: "📖", bg: "#fff0a8", color: "#f2c94c", scored: false, wide: true },
  { id: "balloons", icon: "🎈", bg: "#d4f1ff", color: "#6cc4f0", scored: true, wide: true, game: true, topic: "noun" },
  { id: "mole", icon: "🐰", bg: "#e3fcd9", color: "#7fd796", scored: true, game: true, topic: "noun" },
  { id: "sort", icon: "🧺", bg: "#fff0a8", color: "#f2c94c", scored: true, game: true, topic: "noun" },
  { id: "memory", icon: "🃏", bg: "#ffe9f0", color: "#f59ab8", scored: true, game: true, topic: "number" },
  { id: "boxes", icon: "🎁", bg: "#eadfff", color: "#a78bfa", scored: true, game: true, topic: "noun" },
  { id: "isnoun", icon: "🔍", bg: "#eadfff", color: "#a78bfa", scored: true, topic: "noun" },
  { id: "kind", icon: "🗂️", bg: "#d6f7dc", color: "#6fd18a", scored: true, topic: "kind" },
  { id: "gender", icon: "⚖️", bg: "#ffd9e4", color: "#ff8fae", scored: true, topic: "gender" },
  { id: "plural", icon: "🔢", bg: "#ffe0cc", color: "#ffa66b", scored: true, topic: "number" },
  { id: "fill", icon: "✏️", bg: "#fff4c7", color: "#f2c94c", scored: true, topic: "agree" },
  { id: "find", icon: "🦋", bg: "#e6f3ff", color: "#8fb8ea", scored: true, topic: "find" },
];
export const SCORED = ACTIVITIES.filter((a) => a.scored);
export const activityById = (id: string) => ACTIVITIES.find((a) => a.id === id);

export const LEVEL_COUNT = 3;
/** Minimum score (0-100) for an activity to count as passed. */
export const PASS = 70;
/** Distinct passed activities needed to open the next level. */
export const NEED = 3;
/** Questions per quiz round. */
export const ROUND = 8;
