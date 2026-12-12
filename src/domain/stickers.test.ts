import { describe, expect, it } from "vitest";
import type { Attempt } from "../data/types";
import { buildProgress, isUnlocked, passedCount, type ProgressRules } from "./progress";
import { albumFor, earnedStickers, newStickers, withRound } from "./stickers";

const rules: ProgressRules = { levelCount: 2, pass: 70, need: 2, scoredIds: ["a", "b", "c"] };
let n = 0;
const attempt = (activityId: string, level: number, score: number): Attempt => ({
  id: String(++n),
  studentId: "s",
  unitId: "u",
  activityId,
  level,
  score,
  correct: 0,
  total: 0,
  topics: {},
  createdAt: "2026-01-01T00:00:00Z",
});
const earned = (...attempts: Attempt[]) => [...earnedStickers(buildProgress(attempts, rules), rules)].sort();

describe("a bonus game's rounds", () => {
  // Saved under an id that is in no unit's scored list (docs/adr/0004).
  const bonus = [attempt("bonus-rocket", 0, 100), attempt("bonus-rocket", 0, 100), attempt("bonus-tower", 0, 90)];

  it("never open the next level, however good they are", () => {
    const p = buildProgress(bonus, rules);
    expect(passedCount(p, 0, rules)).toBe(0);
    expect(isUnlocked(p, 1, rules)).toBe(false);
  });

  it("still earn the stickers for playing", () => {
    expect(earned(...bonus)).toEqual(["first", "perfect"]);
  });
});

describe("albumFor", () => {
  it("has one level sticker per level of the unit", () => {
    expect(albumFor(rules).filter((s) => s.kind === "level").map((s) => s.level)).toEqual([0, 1]);
  });

  it("has no level sticker and no all-tasks sticker in a unit with one level", () => {
    const oneLevel: ProgressRules = { levelCount: 1, pass: 70, need: 2, scoredIds: ["a", "b"] };
    expect(albumFor(oneLevel).map((s) => s.kind)).toEqual(["first", "pass", "tryAgain", "explorer", "perfect", "rounds", "unit"]);
    const done = buildProgress([attempt("a", 0, 80), attempt("b", 0, 80)], oneLevel);
    expect([...earnedStickers(done, oneLevel)].sort()).toEqual(["first", "pass", "unit"]);
  });

  it("gives every sticker its own id", () => {
    const ids = albumFor(rules).map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe("earnedStickers", () => {
  it("gives a child who has not played nothing", () => {
    expect(earned()).toEqual([]);
  });

  it("gives the first sticker for any round, even a failed one", () => {
    expect(earned(attempt("a", 0, 10))).toEqual(["first"]);
  });

  it("gives a sticker for the first passed task", () => {
    expect(earned(attempt("a", 0, 70))).toEqual(["first", "pass"]);
  });

  it("gives a sticker for a perfect score", () => {
    expect(earned(attempt("a", 0, 100))).toContain("perfect");
  });

  it("gives a sticker for coming back to the same task three times", () => {
    expect(earned(attempt("a", 0, 20), attempt("a", 0, 30))).not.toContain("tryAgain");
    expect(earned(attempt("a", 0, 20), attempt("a", 0, 30), attempt("a", 0, 40))).toContain("tryAgain");
  });

  it("gives a level sticker once enough of its tasks are passed", () => {
    expect(earned(attempt("a", 0, 80))).not.toContain("level-0");
    expect(earned(attempt("a", 0, 80), attempt("b", 0, 80))).toContain("level-0");
  });

  it("gives the all-tasks sticker for passing every task of one level", () => {
    expect(earned(attempt("a", 0, 80), attempt("b", 0, 80))).not.toContain("allTasks");
    expect(earned(attempt("a", 0, 80), attempt("b", 0, 80), attempt("c", 0, 80))).toContain("allTasks");
  });

  it("gives the unit sticker only when every level is done", () => {
    const levelOne = [attempt("a", 0, 80), attempt("b", 0, 80)];
    expect(earned(...levelOne)).not.toContain("unit");
    expect(earned(...levelOne, attempt("a", 1, 80), attempt("b", 1, 80))).toContain("unit");
  });

  it("counts rounds across levels and tasks", () => {
    const ten = Array.from({ length: 10 }, (_, i) => attempt(i % 2 ? "a" : "b", i % 2, 10));
    expect(earned(...ten.slice(0, 9))).not.toContain("rounds");
    expect(earned(...ten)).toContain("rounds");
  });
});

describe("newStickers", () => {
  it("names what a round has just earned, and nothing the child already had", () => {
    const before = buildProgress([attempt("a", 0, 80)], rules);
    const after = withRound(before, { activityId: "b", level: 0, score: 100 });
    expect(newStickers(before, after, rules).map((s) => s.id)).toEqual(["perfect", "level-0"]);
  });

  it("is empty for a round that changes nothing", () => {
    const before = buildProgress([attempt("a", 0, 80), attempt("a", 0, 80)], rules);
    const after = withRound(before, { activityId: "b", level: 0, score: 10 });
    expect(newStickers(before, after, rules)).toEqual([]);
  });
});

describe("withRound", () => {
  it("keeps the best score and adds a play, without changing the original", () => {
    const before = buildProgress([attempt("a", 0, 80)], rules);
    const after = withRound(before, { activityId: "a", level: 0, score: 50 });
    expect(after.best[0].a).toBe(80);
    expect(after.plays[0].a).toBe(2);
    expect(before.plays[0].a).toBe(1);
  });
});
