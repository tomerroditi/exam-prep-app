import { describe, expect, it } from "vitest";
import type { Attempt } from "../data/types";
import { allLevelsPassed, buildProgress, isBlocked, isUnlocked, passedCount, recommend, starsFor, weakTopics, type ProgressRules } from "./progress";

const rules: ProgressRules = { levelCount: 3, pass: 70, need: 3, scoredIds: ["a", "b", "c", "d", "e", "f"] };

let n = 0;
function attempt(activityId: string, level: number, score: number, topics: Attempt["topics"] = {}): Attempt {
  n++;
  return { id: String(n), studentId: "s", unitId: "u", activityId, level, score, correct: 0, total: 8, topics, createdAt: new Date(2026, 0, n).toISOString() };
}
const progress = (...attempts: Attempt[]) => buildProgress(attempts, rules);

describe("buildProgress", () => {
  it("keeps the best score and counts plays per level", () => {
    const p = progress(attempt("a", 0, 50), attempt("a", 0, 90), attempt("a", 0, 60), attempt("a", 1, 40));
    expect(p.best[0].a).toBe(90);
    expect(p.plays[0].a).toBe(3);
    expect(p.best[1].a).toBe(40);
  });

  it("sums topic tallies across attempts", () => {
    const p = progress(attempt("a", 0, 50, { noun: { ok: 2, bad: 1 } }), attempt("b", 0, 50, { noun: { ok: 1, bad: 3 } }));
    expect(p.topics.noun).toEqual({ ok: 3, bad: 4 });
  });

  it("ignores attempts at a level that does not exist", () => {
    expect(progress(attempt("a", 7, 100)).best.every((level) => Object.keys(level).length === 0)).toBe(true);
  });
});

describe("unlocking", () => {
  it("opens the next level after enough different activities are passed", () => {
    const two = progress(attempt("a", 0, 70), attempt("b", 0, 100));
    expect(passedCount(two, 0, rules)).toBe(2);
    expect(isUnlocked(two, 1, rules)).toBe(false);
    const three = progress(attempt("a", 0, 70), attempt("b", 0, 100), attempt("c", 0, 71));
    expect(isUnlocked(three, 1, rules)).toBe(true);
    expect(isUnlocked(three, 2, rules)).toBe(false);
  });

  it("does not count a score below the pass mark or the same activity twice", () => {
    const p = progress(attempt("a", 0, 100), attempt("a", 0, 100), attempt("b", 0, 69), attempt("c", 0, 80));
    expect(isUnlocked(p, 1, rules)).toBe(false);
  });

  it("opens everything when the class has unlock-all, but never a level past the last", () => {
    expect(isUnlocked(progress(), 2, rules, true)).toBe(true);
    expect(isUnlocked(progress(), 3, rules, true)).toBe(false);
  });

  it("gives stars at 3, 6 and 9 passed activities", () => {
    const passed = (count: number) => progress(...rules.scoredIds.slice(0, count).map((id) => attempt(id, 0, 100)));
    expect(starsFor(passed(2), 0, rules)).toBe(0);
    expect(starsFor(passed(3), 0, rules)).toBe(1);
    expect(starsFor(passed(6), 0, rules)).toBe(2);
  });
});

describe("a unit's own rules", () => {
  it("gives stars at the unit's own steps", () => {
    const small = { ...rules, stars: [4, 5] as [number, number] };
    const passed = (count: number) => progress(...rules.scoredIds.slice(0, count).map((id) => attempt(id, 0, 100)));
    expect(starsFor(passed(3), 0, small)).toBe(1);
    expect(starsFor(passed(4), 0, small)).toBe(2);
    expect(starsFor(passed(5), 0, small)).toBe(3);
  });

  it("never closes a repeated activity when the unit does not block repeats", () => {
    const p = progress(...rules.scoredIds.slice(0, 3).map((id) => attempt(id, 0, 100)));
    expect(isBlocked(p, rules.scoredIds[0], 1, rules)).toBe(true);
    expect(isBlocked(p, rules.scoredIds[0], 1, { ...rules, blockRepeats: false })).toBe(false);
  });
});

describe("isBlocked", () => {
  const p = progress(attempt("a", 0, 100), attempt("b", 0, 100), attempt("c", 0, 100));

  it("closes an activity already passed on an easier level", () => {
    expect(isBlocked(p, "a", 1, rules)).toBe(true);
    expect(isBlocked(p, "d", 1, rules)).toBe(false);
    expect(isBlocked(p, "a", 0, rules)).toBe(false);
  });

  it("stops blocking when too few fresh activities remain to pass the level", () => {
    const few: ProgressRules = { ...rules, scoredIds: ["a", "b", "c", "d"] };
    expect(isBlocked(buildProgress([attempt("a", 0, 100), attempt("b", 0, 100), attempt("c", 0, 100)], few), "a", 1, few)).toBe(false);
  });

  it("never blocks under unlock-all", () => {
    expect(isBlocked(p, "a", 1, rules, true)).toBe(false);
  });
});

describe("topics and recommendations", () => {
  it("flags a topic as weak only with enough answers", () => {
    expect(weakTopics(progress(attempt("a", 0, 0, { noun: { ok: 0, bad: 2 } })))).toEqual([]);
    expect(weakTopics(progress(attempt("a", 0, 0, { noun: { ok: 1, bad: 2 } })))).toEqual(["noun"]);
  });

  it("recommends starting, continuing, levelling up, then done", () => {
    expect(recommend(progress(), rules).kind).toBe("start");
    expect(recommend(progress(attempt("a", 0, 40)), rules)).toMatchObject({ kind: "continue", level: 0 });
    const levelOne = ["a", "b", "c"].map((id) => attempt(id, 0, 100));
    expect(recommend(progress(...levelOne), rules)).toMatchObject({ kind: "levelUp", level: 1 });
    const everything = [0, 1, 2].flatMap((level) => rules.scoredIds.map((id) => attempt(id, level, 100)));
    expect(recommend(progress(...everything), rules).kind).toBe("done");
    expect(allLevelsPassed(progress(...everything), rules)).toBe(true);
    expect(allLevelsPassed(progress(...levelOne), rules)).toBe(false);
  });
});
