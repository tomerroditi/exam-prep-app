import type { Topic } from "../../content/persons";
import type { KitActivity } from "../kit/types";

export type ActivityId = "learn" | "monster" | "fishing" | "race" | "wheel" | "escape" | "who" | "tense" | "fill" | "command" | "tf" | "read";
export type { QuizId } from "../../content/persons";

export interface ActivityDef extends KitActivity {
  id: ActivityId;
  topic?: Topic;
}

// The author's list, in her order: the lesson, her five games, then the quizzes and the passage.
export const ACTIVITIES: ActivityDef[] = [
  { id: "learn", icon: "📖", bg: "#fff0a8", color: "#f2c94c", scored: false, wide: true },
  { id: "monster", icon: "👾", bg: "#eadfff", color: "#a78bfa", scored: true, game: true, wide: true, topic: "agree" },
  { id: "fishing", icon: "🎣", bg: "#d4f1ff", color: "#6cc4f0", scored: true, game: true, topic: "tense" },
  { id: "race", icon: "🚀", bg: "#dfe0ff", color: "#8f8bea", scored: true, game: true, topic: "tense" },
  { id: "wheel", icon: "🎡", bg: "#ffe9f0", color: "#f59ab8", scored: true, game: true, topic: "conj" },
  { id: "escape", icon: "🔐", bg: "#ffe0cc", color: "#ffa66b", scored: true, game: true, topic: "read" },
  { id: "who", icon: "🙋", bg: "#eadfff", color: "#a78bfa", scored: true, topic: "pron" },
  { id: "tense", icon: "⏰", bg: "#d4f1ff", color: "#6cc4f0", scored: true, topic: "tense" },
  { id: "fill", icon: "✏️", bg: "#ffe0cc", color: "#ffa66b", scored: true, topic: "conj" },
  { id: "command", icon: "📣", bg: "#ffd9e4", color: "#ff8fae", scored: true, topic: "imp" },
  { id: "tf", icon: "👍", bg: "#d6f7dc", color: "#6fd18a", scored: true, topic: "agree" },
  { id: "read", icon: "🦋", bg: "#e6f3ff", color: "#8fb8ea", scored: true, topic: "read" },
];
export const SCORED = ACTIVITIES.filter((a) => a.scored);

export const LEVEL_COUNT = 3;
/** Minimum score (0-100) for an activity to count as passed. */
export const PASS = 70;
/** Distinct passed activities needed to open the next level. */
export const NEED = 3;
