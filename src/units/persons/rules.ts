import type { ProgressRules } from "../../domain/progress";
import { LEVEL_COUNT, NEED, PASS, SCORED } from "./config";

// Six scored activities: stars at 3, 4 and 5 passed. Every activity stays open at every level,
// because each level asks harder questions in the same six activities.
export const RULES: ProgressRules = { levelCount: LEVEL_COUNT, pass: PASS, need: NEED, scoredIds: SCORED.map((a) => a.id), stars: [4, 5], blockRepeats: false };
