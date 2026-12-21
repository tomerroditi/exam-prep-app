import type { Topic } from "../../content/homonyms";
import type { KitActivity } from "../kit/types";

export type ActivityId = "learnG" | "doors" | "race" | "fishing" | "wheel" | "twin" | "mean" | "learnP" | "mail" | "monster" | "memory" | "wheelP" | "twinP" | "write" | "kind" | "escape" | "read";

export interface ActivityDef extends KitActivity {
  id: ActivityId;
  topic?: Topic;
  /** Has an opening screen: how it is played and what to remember (`acts.<id>.how`, `.rule`). */
  intro?: boolean;
}

// The author's list, in her order and her three parts: homographs, homophones, both together.
export const ACTIVITIES: ActivityDef[] = [
  { id: "learnG", icon: "📖", bg: "#fff0a8", color: "#f2c94c", scored: false, wide: true, lesson: true, section: "hg" },
  { id: "doors", icon: "🚪", bg: "#ffe0cc", color: "#ffa66b", scored: true, game: true, wide: true, topic: "hg", intro: true, section: "hg" },
  { id: "race", icon: "🚀", bg: "#dfe0ff", color: "#8f8bea", scored: true, game: true, topic: "hg", section: "hg" },
  { id: "fishing", icon: "🎣", bg: "#e3fcd9", color: "#7fd796", scored: true, game: true, topic: "hg", section: "hg" },
  { id: "wheel", icon: "🎡", bg: "#ffe9f0", color: "#f59ab8", scored: true, game: true, topic: "hg", intro: true, section: "hg" },
  { id: "twin", icon: "👯", bg: "#d4f1ff", color: "#6cc4f0", scored: true, topic: "hg", intro: true, section: "hg" },
  { id: "mean", icon: "💡", bg: "#d6f7dc", color: "#6fd18a", scored: true, wide: true, topic: "hg", intro: true, section: "hg" },
  { id: "learnP", icon: "📖", bg: "#fff0a8", color: "#f2c94c", scored: false, wide: true, lesson: true, section: "hp" },
  { id: "mail", icon: "📮", bg: "#d4f1ff", color: "#6cc4f0", scored: true, game: true, wide: true, topic: "hp", intro: true, section: "hp" },
  { id: "monster", icon: "👾", bg: "#eadfff", color: "#a78bfa", scored: true, game: true, topic: "hp", intro: true, section: "hp" },
  { id: "memory", icon: "🧠", bg: "#ffd9e4", color: "#ff8fae", scored: true, game: true, topic: "hp", intro: true, section: "hp" },
  { id: "wheelP", icon: "🎡", bg: "#ffe9f0", color: "#f59ab8", scored: true, game: true, topic: "hp", intro: true, section: "hp" },
  { id: "twinP", icon: "👯", bg: "#e3fcd9", color: "#7fd796", scored: true, topic: "hp", intro: true, section: "hp" },
  { id: "write", icon: "✏️", bg: "#ffe0cc", color: "#ffa66b", scored: true, wide: true, topic: "hp", intro: true, section: "hp" },
  { id: "kind", icon: "⚖️", bg: "#ffe0cc", color: "#ffa66b", scored: true, topic: "kind", intro: true, section: "kind" },
  { id: "escape", icon: "🔐", bg: "#fff0a8", color: "#f2c94c", scored: true, game: true, topic: "kind", intro: true, section: "kind" },
  { id: "read", icon: "🦋", bg: "#e6f3ff", color: "#8fb8ea", scored: true, wide: true, topic: "kind", intro: true, section: "kind" },
];
export const SCORED = ACTIVITIES.filter((a) => a.scored);

export const LEVEL_COUNT = 3;
/** Minimum score (0-100) for an activity to count as passed. */
export const PASS = 70;
/** Distinct passed activities needed to open the next level. */
export const NEED = 3;
