import type { Topic } from "../../content/referents";
import type { KitActivity } from "../kit/types";

export type ActivityId = "learn" | "monster" | "fishing" | "race" | "wheel" | "escape" | "memory" | "who" | "mark" | "fill" | "isit" | "syn" | "num" | "split" | "join" | "read";
export type { QuizId } from "../../content/referents";

export interface ActivityDef extends KitActivity {
  id: ActivityId;
  topic?: Topic;
}

// The author's list, in her order: the lesson, her five games and the memory game, then the practice.
export const ACTIVITIES: ActivityDef[] = [
  { id: "learn", icon: "📖", bg: "#fff0a8", color: "#f2c94c", scored: false, wide: true },
  { id: "monster", icon: "👾", bg: "#eadfff", color: "#a78bfa", scored: true, game: true, wide: true, topic: "match" },
  { id: "fishing", icon: "🎣", bg: "#d4f1ff", color: "#6cc4f0", scored: true, game: true, topic: "match" },
  { id: "race", icon: "🚀", bg: "#dfe0ff", color: "#8f8bea", scored: true, game: true, topic: "match" },
  { id: "wheel", icon: "🎡", bg: "#ffe9f0", color: "#f59ab8", scored: true, game: true, topic: "match" },
  { id: "escape", icon: "🔐", bg: "#ffe0cc", color: "#ffa66b", scored: true, game: true, topic: "match" },
  { id: "memory", icon: "🧠", bg: "#e3fcd9", color: "#7fd796", scored: true, game: true, topic: "own" },
  { id: "who", icon: "👉", bg: "#d4f1ff", color: "#6cc4f0", scored: true, topic: "ref" },
  { id: "mark", icon: "🖍️", bg: "#fff0a8", color: "#f2c94c", scored: true, topic: "find" },
  { id: "fill", icon: "🧩", bg: "#ffd9e4", color: "#ff8fae", scored: true, topic: "match" },
  { id: "isit", icon: "🤔", bg: "#d6f7dc", color: "#6fd18a", scored: true, topic: "find" },
  { id: "syn", icon: "🔄", bg: "#ffe0cc", color: "#ffa66b", scored: true, topic: "syn" },
  { id: "num", icon: "🔢", bg: "#e6f3ff", color: "#8fb8ea", scored: true, topic: "num" },
  { id: "split", icon: "✂️", bg: "#eadfff", color: "#a78bfa", scored: true, topic: "own" },
  { id: "join", icon: "🔗", bg: "#ffe9f0", color: "#f59ab8", scored: true, topic: "own" },
  { id: "read", icon: "🦋", bg: "#e6f3ff", color: "#8fb8ea", scored: true, topic: "match" },
];
export const SCORED = ACTIVITIES.filter((a) => a.scored);

export const LEVEL_COUNT = 3;
/** Minimum score (0-100) for an activity to count as passed. */
export const PASS = 70;
/** Distinct passed activities needed to open the next level. */
export const NEED = 3;
/** Steps per round of "who is it?", marking and splitting. */
export const ROUND = 8;
