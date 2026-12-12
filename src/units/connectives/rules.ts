import type { ProgressRules } from "../../domain/progress";
import { LEVEL_COUNT, NEED, PASS, SCORED } from "./config";

// Five scored activities, so the stars step at 3, 4 and 5 passed, and every activity stays open
// at every level: each level brings new words to the same five activities.
export const RULES: ProgressRules = { levelCount: LEVEL_COUNT, pass: PASS, need: NEED, scoredIds: SCORED.map((a) => a.id), stars: [4, 5], blockRepeats: false };
