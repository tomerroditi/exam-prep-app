import type { ProgressRules } from "../../domain/progress";
import { LEVEL_COUNT, NEED, PASS, SCORED } from "./config";

// Seventeen scored activities: stars at 3, 6 and 9 passed. An activity passed at an earlier level is
// greyed at the next one while enough others are left, so a child meets new games (the author's rule).
export const RULES: ProgressRules = { levelCount: LEVEL_COUNT, pass: PASS, need: NEED, scoredIds: SCORED.map((a) => a.id), stars: [6, 9], blockRepeats: true };
