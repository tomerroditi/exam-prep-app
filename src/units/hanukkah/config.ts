import type { BuildingActivity } from "../kit/building/types";

export type ActivityId =
  | "find"
  | "tense"
  | "imperative"
  | "person"
  | "pass1"
  | "order"
  | "floor2"
  | "comic"
  | "ad"
  | "art9"
  | "art10"
  | "art12"
  | "art13"
  | "st17"
  | "st19"
  | "st20"
  | "st22"
  | "pass3"
  | "ktiva";

export interface ActivityDef extends BuildingActivity {
  id: ActivityId;
}

const F1 = { bg: "#c6e8f6", color: "#92cbe3" };
const F2 = { bg: "#fdeba6", color: "#f0d06a" };
const F3 = { bg: "#e5dcf8", color: "#baa7e9" };
const F4 = { bg: "#fce2cf", color: "#f0bc8f" };

// Each floor has its own tasks. One task per floor opens the next one (FLOOR_GATES). The practice
// on a floor's page (the worksheets, the questions on the texts, the order games) is saved at
// every check and shown to the teacher, but opens nothing.
export const ACTIVITIES: ActivityDef[] = [
  { id: "find", floor: 0, icon: "✍️", ...F1, scored: true, topic: "verb" },
  { id: "tense", floor: 0, icon: "⏰", ...F1, scored: true, topic: "tense" },
  { id: "imperative", floor: 0, icon: "🗣️", ...F1, scored: true, topic: "imperative" },
  { id: "person", floor: 0, icon: "👥", ...F1, scored: true, topic: "person" },
  { id: "pass1", floor: 0, icon: "🚪", ...F1, scored: true, wide: true },
  { id: "order", floor: 1, icon: "🕎", ...F2, scored: true, topic: "sequence" },
  { id: "floor2", floor: 1, icon: "✅", ...F2, scored: true },
  { id: "comic", floor: 2, icon: "💬", ...F3, scored: true, topic: "comic" },
  { id: "ad", floor: 2, icon: "📣", ...F3, scored: true, topic: "ad" },
  { id: "art9", floor: 2, icon: "📄", ...F3, scored: true, topic: "article" },
  { id: "art10", floor: 2, icon: "📄", ...F3, scored: true, topic: "article" },
  { id: "art12", floor: 2, icon: "📄", ...F3, scored: true, topic: "article" },
  { id: "art13", floor: 2, icon: "📄", ...F3, scored: true, topic: "article" },
  { id: "st17", floor: 2, icon: "📖", ...F3, scored: true, topic: "story" },
  { id: "st19", floor: 2, icon: "📖", ...F3, scored: true, topic: "story" },
  { id: "st20", floor: 2, icon: "📖", ...F3, scored: true, topic: "story" },
  { id: "st22", floor: 2, icon: "📖", ...F3, scored: true, topic: "sequence" },
  { id: "pass3", floor: 2, icon: "🚪", ...F3, scored: true, wide: true },
  { id: "ktiva", floor: 3, icon: "✏️", ...F4, scored: true, wide: true },
];

/** The four floors are the unit's levels. */
export const LEVEL_COUNT = 4;
/** The pass mark of a pass quiz (פיץ מעבר), as the author set it. */
export const PASS = 85;
/**
 * What finishes each floor and so opens the next: the floor 1 pass quiz, the "I finished" button
 * of floor 2, the floor 3 pass quiz, and a full paragraph on floor 4.
 */
export const FLOOR_GATES: ActivityId[] = ["pass1", "floor2", "pass3", "ktiva"];
