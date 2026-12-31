// A long activity (a Tnufa exam) that a child started and left is saved as an attempt too, so the
// teacher sees it. It is marked in its activity id, counts for nothing (no pass, best score,
// average or topic), and holds only how many questions were answered: `correct` is that count.
import type { Attempt } from "../data/types";

const PREFIX = "unfinished:";

export const unfinishedId = (activityId: string) => PREFIX + activityId;
export const isUnfinished = (a: Pick<Attempt, "activityId">) => a.activityId.startsWith(PREFIX);

export interface Unfinished {
  activityId: string;
  answered: number;
  total: number;
}

/** What a student started and never finished, each activity once with the furthest they got. */
export function unfinishedOf(attempts: Attempt[]): Unfinished[] {
  const finished = new Set(attempts.filter((a) => !isUnfinished(a)).map((a) => a.activityId));
  const furthest = new Map<string, Unfinished>();
  for (const a of attempts) {
    if (!isUnfinished(a)) continue;
    const activityId = a.activityId.slice(PREFIX.length);
    if (finished.has(activityId) || (furthest.get(activityId)?.answered ?? 0) >= a.correct) continue;
    furthest.set(activityId, { activityId, answered: a.correct, total: a.total });
  }
  return [...furthest.values()];
}

/** Questions answered between two saves while the child is still working, in case the tab just closes. */
const SAVE_EVERY = 5;

/** Whether to save an unfinished activity now: at the first answer, then every few, and any new answer when leaving. */
export function shouldSaveUnfinished(answered: number, saved: number, leaving: boolean): boolean {
  return answered > saved && (leaving || saved === 0 || answered - saved >= SAVE_EVERY);
}
