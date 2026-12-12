import type { ProgressRules } from "../../domain/progress";
import { LEVEL_COUNT, NEED, PASS, SCORED } from "./config";

export const RULES: ProgressRules = { levelCount: LEVEL_COUNT, pass: PASS, need: NEED, scoredIds: SCORED.map((a) => a.id), stars: [6, 9], blockRepeats: true };
