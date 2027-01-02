import type { KitActivity } from "../kit/types";

export type ActivityId = "tap" | "gender" | "plural" | "concrete" | "passage" | "context" | "pass1" | "timeline" | "floor2" | "trail" | "pass3" | "journal" | "group";

export interface ActivityDef extends KitActivity {
  id: ActivityId;
  /** The floor (level) the activity belongs to. */
  floor: number;
}

// Each floor has its own tasks. One task per floor opens the next one (FLOOR_GATES); the
// practice tasks are saved and shown to the teacher, but do not open anything.
export const ACTIVITIES: ActivityDef[] = [
  { id: "tap", floor: 0, icon: "👆", bg: "#d4f1ff", color: "#6cc4f0", scored: true, topic: "noun" },
  { id: "gender", floor: 0, icon: "⚖️", bg: "#fff0a8", color: "#f2c94c", scored: true, topic: "gender" },
  { id: "plural", floor: 0, icon: "🔢", bg: "#ffe0cc", color: "#ffa66b", scored: true, topic: "plural" },
  { id: "concrete", floor: 0, icon: "✋", bg: "#eadfff", color: "#a78bfa", scored: true, topic: "concrete" },
  { id: "passage", floor: 0, icon: "🦋", bg: "#d6f7dc", color: "#6fd18a", scored: true, topic: "noun" },
  { id: "context", floor: 0, icon: "🖊️", bg: "#ffd9e4", color: "#ff8fae", scored: true, topic: "context" },
  { id: "pass1", floor: 0, icon: "🚪", bg: "#c6e8f6", color: "#92cbe3", scored: true, wide: true },
  { id: "timeline", floor: 1, icon: "🕰️", bg: "#fff8cc", color: "#f0d06a", scored: true, topic: "sequence" },
  { id: "floor2", floor: 1, icon: "✅", bg: "#fdeba6", color: "#f0d06a", scored: true },
  { id: "trail", floor: 2, icon: "🥾", bg: "#d9f2e6", color: "#7cc9a5", scored: true, wide: true },
  { id: "pass3", floor: 2, icon: "🚪", bg: "#e5dcf8", color: "#baa7e9", scored: true, wide: true },
  { id: "journal", floor: 3, icon: "📔", bg: "#fce2cf", color: "#f0bc8f", scored: true, wide: true },
  // Not played: each child marks it as done at the end of the group task (pages/GroupDone.tsx).
  { id: "group", floor: 3, icon: "🧑‍🤝‍🧑", bg: "#fff3c4", color: "#f5d76a", scored: true },
];

/** The four floors are the unit's levels. */
export const LEVEL_COUNT = 4;
/** The pass mark of a pass quiz (פיץ מעבר), as the author set it. */
export const PASS = 85;
/**
 * What finishes each floor and so opens the next: the floor 1 pass quiz, the "I finished" button
 * of floor 2, the floor 3 pass quiz, and a full travel journal on floor 4.
 */
export const FLOOR_GATES: ActivityId[] = ["pass1", "floor2", "pass3", "journal"];
/** The practice tasks of floor 1's worksheet, in order. */
export const WORKSHEET: ActivityId[] = ["gender", "plural", "concrete", "passage", "context"];
/** The class's nouns game: floor 1's "game" tab leads straight to this unit. */
export const NOUNS_GAME_UNIT = "he-nouns-grade4";

export const activity = (id: ActivityId): ActivityDef => ACTIVITIES.find((a) => a.id === id)!;
