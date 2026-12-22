import type { Topic } from "../../content/gender";
import type { KitActivity } from "../kit/types";

export type ActivityId = "learn" | "king" | "basket" | "monster" | "fishing" | "race" | "wheel" | "escape" | "memory" | "fill" | "det" | "read";

export interface ActivityDef extends KitActivity {
  id: ActivityId;
  topic?: Topic;
  /** Has an opening screen: how it is played and what to remember (`acts.<id>.how`, `.rule`). */
  intro?: boolean;
}

// The author's list, in her order: the lesson, her games, then the practice.
export const ACTIVITIES: ActivityDef[] = [
  { id: "learn", icon: "📖", bg: "#fff0a8", color: "#f2c94c", scored: false, wide: true },
  { id: "king", icon: "🏰", bg: "#ffe0cc", color: "#ffa66b", scored: true, game: true, wide: true, topic: "gen", intro: true },
  { id: "basket", icon: "🧺", bg: "#e3fcd9", color: "#7fd796", scored: true, game: true, wide: true, topic: "agree", intro: true },
  { id: "monster", icon: "👾", bg: "#eadfff", color: "#a78bfa", scored: true, game: true, topic: "agree", intro: true },
  { id: "fishing", icon: "🎣", bg: "#d4f1ff", color: "#6cc4f0", scored: true, game: true, topic: "gen" },
  { id: "race", icon: "🚀", bg: "#dfe0ff", color: "#8f8bea", scored: true, game: true, topic: "num" },
  { id: "wheel", icon: "🎡", bg: "#ffe9f0", color: "#f59ab8", scored: true, game: true, topic: "agree", intro: true },
  { id: "escape", icon: "🔐", bg: "#fff0a8", color: "#f2c94c", scored: true, game: true, topic: "agree", intro: true },
  { id: "memory", icon: "🧠", bg: "#ffd9e4", color: "#ff8fae", scored: true, game: true, topic: "num", intro: true },
  { id: "fill", icon: "✏️", bg: "#d6f7dc", color: "#6fd18a", scored: true, topic: "agree", intro: true },
  { id: "det", icon: "🕵️", bg: "#e6f3ff", color: "#8fb8ea", scored: true, topic: "agree", intro: true },
  { id: "read", icon: "🦋", bg: "#ffe0cc", color: "#ffa66b", scored: true, wide: true, topic: "agree", intro: true },
];
export const SCORED = ACTIVITIES.filter((a) => a.scored);

export const LEVEL_COUNT = 3;
/** Minimum score (0-100) for an activity to count as passed. */
export const PASS = 70;
/** Distinct passed activities needed to open the next level. */
export const NEED = 3;
