import { describe, expect, it } from "vitest";
import strings from "../../content/building4/strings.he.json";
import { LYRICS, PASS_LASHON, PASS_SHIR, STORY_FIELDS, WS_A, WS_B, WS_C, isTarget, sameAnswer, words } from "../../content/building4";
import type { Attempt } from "../../data/types";
import { allLevelsPassed, buildProgress, isUnlocked } from "../../domain/progress";
import { ACTIVITIES, FLOOR_GATES, LEVEL_COUNT } from "./config";
import { RULES } from "./rules";

const attempt = (activityId: string, level: number, score: number): Attempt => ({
  id: `${activityId}-${level}-${score}`,
  studentId: "s",
  unitId: "he-building4-grade4",
  activityId,
  level,
  score,
  correct: 0,
  total: 0,
  topics: {},
  createdAt: "2026-12-18T09:00:00Z",
});

describe("the building 4 content", () => {
  it("has two pass quizzes of ten questions, each with its right answer among its options and a topic", () => {
    for (const quiz of [PASS_LASHON, PASS_SHIR]) {
      expect(quiz).toHaveLength(10);
      for (const q of quiz) {
        expect(q.correct).toBeGreaterThanOrEqual(0);
        expect(q.correct).toBeLessThan(q.options.length);
        expect(strings.topics[q.topic as keyof typeof strings.topics]).toBeTruthy();
      }
    }
  });

  it("can mark every referent of part A: each is a word of its sentence", () => {
    expect(WS_A).toHaveLength(10);
    for (const r of WS_A) {
      const found = words(r.sentence).filter((w) => isTarget(w.clean, r.targets));
      expect(found).toHaveLength(r.targets.length);
    }
    // "לחדרו" is the referent "חדרו" with a prefix letter; a longer word that only ends like a referent is not one.
    expect(isTarget("לחדרו", ["חדרו"])).toBe(true);
    expect(isTarget("אוהבים", ["הם"])).toBe(false);
  });

  it("asks part B about a word of its sentence, and accepts its answer with spaces or vowel marks", () => {
    for (const r of WS_B) expect(r.word).toContain(r.hint);
    expect(sameAnswer(" הספר  שלו ", "הספר שלו")).toBe(true);
    expect(sameAnswer("הַסֵּפֶר שֶׁלּוֹ", "הספר שלו")).toBe(true);
    expect(sameAnswer("הספרים שלו", "הספר שלו")).toBe(false);
  });

  it("has part C's five words, the song's four verses and the story's five parts", () => {
    expect(WS_C).toHaveLength(5);
    expect(LYRICS.filter((s) => s.kind === "verse")).toHaveLength(4);
    expect(STORY_FIELDS).toHaveLength(5);
  });

  it("credits Lior Shaham and the author, and names every task", () => {
    expect(strings.f3.liorCredit).toContain("ליאור שחם");
    expect(strings.unit.credit).toContain("אלמוג עזרא");
    expect(strings.f1.gameCredit).toContain("אלמוג עזרא");
    for (const a of ACTIVITIES) {
      expect(strings.acts[a.id].n).toBeTruthy();
      expect(strings.acts[a.id].p).toBeTruthy();
    }
  });
});

describe("the building 4 floors", () => {
  it("has one gate per floor, on its own floor", () => {
    expect(FLOOR_GATES).toHaveLength(LEVEL_COUNT);
    FLOOR_GATES.forEach((id, floor) => expect(ACTIVITIES.find((a) => a.id === id)?.floor).toBe(floor));
  });

  it("opens each floor only when the one below it is finished, at 85 for a pass quiz", () => {
    const opened = (attempts: Attempt[]) => Array.from({ length: LEVEL_COUNT }, (_, floor) => isUnlocked(buildProgress(attempts, RULES), floor, RULES));
    expect(opened([])).toEqual([true, false, false, false]);
    expect(opened([attempt("tapr", 0, 100), attempt("split", 0, 100)])).toEqual([true, false, false, false]);
    expect(opened([attempt("pass1", 0, 80)])).toEqual([true, false, false, false]);
    expect(opened([attempt("pass1", 0, 90)])).toEqual([true, true, false, false]);
    expect(opened([attempt("pass1", 0, 90), attempt("floor2", 1, 100)])).toEqual([true, true, true, false]);
    expect(opened([attempt("pass1", 0, 90), attempt("floor2", 1, 100), attempt("pass3", 2, 70)])).toEqual([true, true, true, false]);
    expect(opened([attempt("pass1", 0, 90), attempt("floor2", 1, 100), attempt("pass3", 2, 85)])).toEqual([true, true, true, true]);
  });

  it("is finished when the story is full on floor 4", () => {
    const three = [attempt("pass1", 0, 90), attempt("floor2", 1, 100), attempt("pass3", 2, 100)];
    expect(allLevelsPassed(buildProgress(three, RULES), RULES)).toBe(false);
    expect(allLevelsPassed(buildProgress([...three, attempt("story", 3, 100)], RULES), RULES)).toBe(true);
  });
});
