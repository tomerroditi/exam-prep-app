import type { Topic } from "../../content/fact-opinion";
import type { KitActivity } from "../kit/types";

export type ActivityId = "learn" | "news" | "spot" | "basket" | "fo" | "sig" | "monster" | "chat" | "shop" | "escape" | "memory" | "arg" | "asm" | "read";

export interface ActivityDef extends KitActivity {
  id: ActivityId;
  topic?: Topic;
  /** Has an opening screen: how it is played and what to remember (`acts.<id>.how`, `.rule`). */
  intro?: boolean;
}

// The author's list, in her order: the lesson, her games and the practice, mixed as she placed them.
export const ACTIVITIES: ActivityDef[] = [
  { id: "learn", icon: "📖", bg: "#fff0a8", color: "#f2c94c", scored: false, wide: true },
  { id: "news", icon: "📰", bg: "#ffe0cc", color: "#ffa66b", scored: true, game: true, wide: true, topic: "fo", intro: true },
  { id: "spot", icon: "🔦", bg: "#e6f3ff", color: "#8fb8ea", scored: true, game: true, wide: true, topic: "fo", intro: true },
  { id: "basket", icon: "🧺", bg: "#e3fcd9", color: "#7fd796", scored: true, game: true, wide: true, topic: "sig", intro: true },
  { id: "fo", icon: "⚖️", bg: "#d6f7dc", color: "#6fd18a", scored: true, topic: "fo", intro: true },
  { id: "sig", icon: "🏷️", bg: "#ffe9f0", color: "#f59ab8", scored: true, topic: "sig", intro: true },
  { id: "monster", icon: "👾", bg: "#eadfff", color: "#a78bfa", scored: true, game: true, topic: "hk", intro: true },
  { id: "chat", icon: "💬", bg: "#d6f7dc", color: "#6fd18a", scored: true, game: true, topic: "fo", intro: true },
  { id: "shop", icon: "🛒", bg: "#e6f3ff", color: "#8fb8ea", scored: true, game: true, wide: true, topic: "fo", intro: true },
  { id: "escape", icon: "🔐", bg: "#fff0a8", color: "#f2c94c", scored: true, game: true, topic: "fo", intro: true },
  { id: "memory", icon: "🧠", bg: "#ffd9e4", color: "#ff8fae", scored: true, game: true, topic: "fo", intro: true },
  { id: "arg", icon: "💡", bg: "#e6f3ff", color: "#8fb8ea", scored: true, topic: "arg", intro: true },
  { id: "asm", icon: "🗳️", bg: "#eadfff", color: "#a78bfa", scored: true, game: true, topic: "arg", intro: true },
  { id: "read", icon: "🦋", bg: "#ffe0cc", color: "#ffa66b", scored: true, wide: true, topic: "fo", intro: true },
];
export const SCORED = ACTIVITIES.filter((a) => a.scored);

export const LEVEL_COUNT = 3;
/** Minimum score (0-100) for an activity to count as passed. */
export const PASS = 70;
/** Distinct passed activities needed to open the next level. */
export const NEED = 3;
