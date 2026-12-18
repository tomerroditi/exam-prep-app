import type { ProgressRules } from "../../domain/progress";
import { FLOOR_GATES, LEVEL_COUNT, PASS } from "./config";

// Four floors. A floor is finished by its one gate task (each gate is played only on its own
// floor), which opens the next floor; finishing all four finishes the building. The practice
// tasks are saved for the teacher but do not count. A finished floor is three stars.
export const RULES: ProgressRules = { levelCount: LEVEL_COUNT, pass: PASS, need: 1, scoredIds: FLOOR_GATES, stars: [1, 1], blockRepeats: false, levelTasks: (floor) => [FLOOR_GATES[floor]] };
