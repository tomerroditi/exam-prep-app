import type { ProgressRules } from "../../domain/progress";
import { LEVEL_COUNT, PARTS, PASS } from "./config";

// One level. The unit is finished when the three parts of the worksheet are passed; the extra
// games are saved and shown to the teacher, but do not count.
export const RULES: ProgressRules = { levelCount: LEVEL_COUNT, pass: PASS, need: PARTS.length, scoredIds: PARTS, stars: [PARTS.length, PARTS.length], blockRepeats: false };
