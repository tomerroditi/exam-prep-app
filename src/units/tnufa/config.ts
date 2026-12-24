import { EXAM_COUNT } from "../../content/tnufa/meta";
import type { ProgressRules } from "../../domain/progress";
import type { KitActivity } from "../kit/types";

const exams = Array.from({ length: EXAM_COUNT }, (_, i) => i + 1);
/** The pass mark the author's exams name ("עמדת ברף של 85"). */
export const PASS = 85;

// Each exam, its language section and the simulation are saved as attempts of their own.
export const examId = (n: number) => `mivhan-${n}`;
export const lashonId = (n: number) => `lashon-${n}`;
export const SIM_ID = "simulatsia";
export const EXAM_IDS = exams.map(examId);

export const ACTIVITIES: KitActivity[] = [
  ...exams.map((n) => ({ id: examId(n), icon: "📝", bg: "#e5dcf8", color: "#baa7e9", scored: true, wide: true })),
  ...exams.map((n) => ({ id: lashonId(n), icon: "🔤", bg: "#c6e8f6", color: "#92cbe3", scored: true })),
  { id: SIM_ID, icon: "⏱️", bg: "#fdeba6", color: "#f0d06a", scored: true, wide: true },
];

// One level. The bank is finished when every exam is passed at 85; the language sections and the
// simulation are saved and shown to the teacher, but do not count.
export const RULES: ProgressRules = { levelCount: 1, pass: PASS, need: EXAM_IDS.length, scoredIds: EXAM_IDS, stars: [EXAM_IDS.length, EXAM_IDS.length], blockRepeats: false };
