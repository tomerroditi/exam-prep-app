import type { BuildingActivity } from "../kit/building/types";

export type ActivityId = "tapr" | "split" | "pass1" | "floor2" | "pass3" | "story";

export interface ActivityDef extends BuildingActivity {
  id: ActivityId;
}

// Each floor has its own tasks. One task per floor opens the next one (FLOOR_GATES); the
// practice tasks are saved and shown to the teacher, but do not open anything.
export const ACTIVITIES: ActivityDef[] = [
  { id: "tapr", floor: 0, icon: "🖍️", bg: "#d4f1ff", color: "#6cc4f0", scored: true, topic: "referent" },
  { id: "split", floor: 0, icon: "✂️", bg: "#ffd9e4", color: "#ff8fae", scored: true, topic: "possessive" },
  { id: "pass1", floor: 0, icon: "🚪", bg: "#c6e8f6", color: "#92cbe3", scored: true, wide: true },
  { id: "floor2", floor: 1, icon: "✅", bg: "#fdeba6", color: "#f0d06a", scored: true },
  { id: "pass3", floor: 2, icon: "🚪", bg: "#e5dcf8", color: "#baa7e9", scored: true, wide: true },
  { id: "story", floor: 3, icon: "✍️", bg: "#fce2cf", color: "#f0bc8f", scored: true, wide: true },
];

/** The four floors are the unit's levels. */
export const LEVEL_COUNT = 4;
/** The pass mark of a pass quiz (פיץ מעבר), as the author set it. */
export const PASS = 85;
/**
 * What finishes each floor and so opens the next: the floor 1 pass quiz, the "I finished" button
 * of floor 2, the floor 3 pass quiz, and a full story on floor 4.
 */
export const FLOOR_GATES: ActivityId[] = ["pass1", "floor2", "pass3", "story"];
/** The class's referents game: floor 1's "game" tab opens this unit, as the author's game did. */
export const REFERENTS_GAME_UNIT = "he-referents-grade4";
/** Its games, each opened straight from the tab. */
export const REFERENTS_GAMES = [
  { id: "monster", icon: "👾" },
  { id: "fishing", icon: "🎣" },
  { id: "race", icon: "🚀" },
  { id: "wheel", icon: "🎡" },
  { id: "escape", icon: "🔐" },
  { id: "memory", icon: "🧠" },
];
