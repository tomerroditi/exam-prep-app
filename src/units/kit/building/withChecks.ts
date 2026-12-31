import type { AnswerCheck } from "./answerCheck";
import type { RevealItem } from "./types";

/** The author's questions, each with its check, matched by order. */
export const withChecks = (items: RevealItem[], checks: AnswerCheck[]): RevealItem[] => items.map((item, i) => ({ ...item, check: checks[i] }));
