import { describe, expect, it } from "vitest";
import type { Attempt } from "../data/types";
import { averageBest, buildProgress, passedCount } from "./progress";
import { shouldSaveUnfinished, unfinishedId, unfinishedOf } from "./unfinished";

const attempt = (activityId: string, correct: number, over: Partial<Attempt> = {}): Attempt => ({ id: `${activityId}${correct}`, studentId: "s", unitId: "u", activityId, level: 0, score: 0, correct, total: 22, topics: {}, createdAt: "2026-12-31T09:00:00Z", ...over });
const rules = { levelCount: 1, pass: 85, need: 1, scoredIds: ["exam"] };

describe("unfinished activities", () => {
  it("lists each once, with the furthest the student got", () => {
    expect(unfinishedOf([attempt(unfinishedId("exam"), 6), attempt(unfinishedId("exam"), 14), attempt(unfinishedId("exam"), 1)])).toEqual([{ activityId: "exam", answered: 14, total: 22 }]);
  });

  it("drops an activity that was finished", () => {
    expect(unfinishedOf([attempt(unfinishedId("exam"), 6), attempt("exam", 20, { score: 90 })])).toEqual([]);
  });

  it("count for nothing but being active", () => {
    const p = buildProgress([attempt("exam", 20, { score: 90 }), attempt(unfinishedId("other"), 6, { createdAt: "2027-01-02T09:00:00Z" })], rules);
    expect(passedCount(p, 0, rules)).toBe(1);
    expect(averageBest(p)).toBe(90);
    expect(p.lastActiveAt).toBe("2027-01-02T09:00:00Z");
  });

  it("are saved at the first answer, every five, and on leaving, never without a new answer", () => {
    expect(shouldSaveUnfinished(0, 0, true)).toBe(false);
    expect(shouldSaveUnfinished(1, 0, false)).toBe(true);
    expect(shouldSaveUnfinished(5, 1, false)).toBe(false);
    expect(shouldSaveUnfinished(6, 1, false)).toBe(true);
    expect(shouldSaveUnfinished(5, 1, true)).toBe(true);
    expect(shouldSaveUnfinished(5, 5, true)).toBe(false);
  });
});
