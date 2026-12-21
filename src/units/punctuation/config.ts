import type { Topic } from "../../content/punctuation";
import type { KitActivity } from "../kit/types";

export type ActivityId = "learn" | "voice" | "comma" | "storm" | "monster" | "fishing" | "race" | "wheel" | "escape" | "memory" | "miss" | "speech" | "twist" | "situ" | "read";

export interface ActivityDef extends KitActivity {
  id: ActivityId;
  topic?: Topic;
  /** Has an opening screen: how it is played and what to remember (`acts.<id>.how`, `.rule`). */
  intro?: boolean;
}

// The author's list, in her order: the lesson, her games, then the practice.
export const ACTIVITIES: ActivityDef[] = [
  { id: "learn", icon: "📖", bg: "#fff0a8", color: "#f2c94c", scored: false, wide: true },
  { id: "voice", icon: "🎬", bg: "#ffe0cc", color: "#ffa66b", scored: true, game: true, wide: true, topic: "end", intro: true },
  { id: "comma", icon: "🪡", bg: "#e3fcd9", color: "#7fd796", scored: true, game: true, wide: true, topic: "comma", intro: true },
  { id: "storm", icon: "🌪️", bg: "#dff3f7", color: "#6bb9c9", scored: true, game: true, wide: true, topic: "all", intro: true },
  { id: "monster", icon: "👾", bg: "#eadfff", color: "#a78bfa", scored: true, game: true, topic: "all", intro: true },
  { id: "fishing", icon: "🎣", bg: "#d4f1ff", color: "#6cc4f0", scored: true, game: true, topic: "end" },
  { id: "race", icon: "🚀", bg: "#dfe0ff", color: "#8f8bea", scored: true, game: true, topic: "end" },
  { id: "wheel", icon: "🎡", bg: "#ffe9f0", color: "#f59ab8", scored: true, game: true, topic: "all", intro: true },
  { id: "escape", icon: "🔐", bg: "#fff0a8", color: "#f2c94c", scored: true, game: true, topic: "all", intro: true },
  { id: "memory", icon: "🧠", bg: "#ffd9e4", color: "#ff8fae", scored: true, game: true, topic: "all", intro: true },
  { id: "miss", icon: "🧩", bg: "#d6f7dc", color: "#6fd18a", scored: true, topic: "all", intro: true },
  { id: "speech", icon: "💬", bg: "#d4f1ff", color: "#6cc4f0", scored: true, topic: "quote", intro: true },
  { id: "twist", icon: "🪄", bg: "#ffe0cc", color: "#ffa66b", scored: true, topic: "all", intro: true },
  { id: "situ", icon: "✍️", bg: "#fff0a8", color: "#f2c94c", scored: true, topic: "all", intro: true },
  { id: "read", icon: "🦋", bg: "#e6f3ff", color: "#8fb8ea", scored: true, wide: true, topic: "all", intro: true },
];
export const SCORED = ACTIVITIES.filter((a) => a.scored);

export const LEVEL_COUNT = 3;
/** Minimum score (0-100) for an activity to count as passed. */
export const PASS = 70;
/** Distinct passed activities needed to open the next level. */
export const NEED = 3;
