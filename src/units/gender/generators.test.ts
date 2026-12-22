import { describe, expect, it } from "vitest";
import { BASKET, GAME, GEN, LESSON_PARTS, READ, basketBag, basketSlots, helpHtml, kingRound, lessonHtml, memoryPairs, memoryScore } from "../../content/gender";
import { LEVEL_COUNT, SCORED } from "./config";
import { GENERATORS, genderArcade, mixedQuestions } from "./generators";
import { RULES } from "./rules";

const LEVELS = Array.from({ length: LEVEL_COUNT }, (_, i) => i);
const QUIZZES = ["fill", "det", "king", "cat", "phrase", "plu"] as const;
const valid = (q: { opts: string[]; ans: string; after: string }) => {
  expect(q.opts).toContain(q.ans);
  expect(new Set(q.opts).size).toBe(q.opts.length);
  expect(q.after).toBeTruthy();
};

describe("gender and number unit", () => {
  it("builds every quiz at every level with the answer among the options", () => {
    for (const L of LEVELS)
      for (const id of QUIZZES) {
        const qs = GENERATORS[id](L);
        expect(qs.length).toBeGreaterThan(0);
        qs.forEach(valid);
      }
  });

  it("mixes a round without repeating a question", () => {
    for (const L of LEVELS) {
      const qs = mixedQuestions(L, 8);
      expect(qs).toHaveLength(8);
      expect(new Set(qs.map((q) => q.prompt + q.ans)).size).toBe(8);
    }
  });

  it("feeds the shared games", () => {
    for (const L of LEVELS) {
      expect(genderArcade.fix(L, 14)).toHaveLength(14);
      genderArcade.fix(L, 14).forEach((q) => expect(q.say).toContain("bad-w"));
      expect(genderArcade.race(L, 14)).toHaveLength(14);
      for (const r of GAME.fish(L)) expect(r.list.filter((f) => f.ok)).toHaveLength(5);
      const labels = genderArcade.wheelLabels(L);
      const wheel = genderArcade.wheel(L);
      expect(wheel).toHaveLength(labels.length);
      wheel.forEach((s) => expect(labels[s.g]).toBe(s.chips[0][0]));
      genderArcade.locks.forEach((lock) => expect(lock(L).length).toBeGreaterThan(1));
    }
  });

  it("asks one kingdom question per noun, with one right gate", () => {
    for (const L of LEVELS) {
      const steps = kingRound(L);
      expect(steps).toHaveLength(10);
      steps.forEach((s) => expect(s.opts.filter((o) => o.ok)).toHaveLength(1));
    }
  });

  it("puts every missing word in the basket, and two spare forms above the easy level", () => {
    for (const L of LEVELS)
      for (const x of BASKET[L]) {
        const sl = basketSlots(x.p);
        const bag = basketBag(L, sl);
        expect(bag.length).toBe(sl.length + (L ? 2 : 0));
        sl.forEach((w) => expect(bag).toContain(w));
      }
  });

  it("has passages, pairs, a lesson and help", () => {
    for (const L of LEVELS) {
      expect(READ[L]).toHaveLength(6);
      READ[L].forEach((r) => expect(r.p).toContain("[["));
      expect(memoryPairs(L)).toHaveLength(6);
    }
    expect(memoryScore(9)).toBe(100);
    expect(memoryScore(40)).toBe(40);
    for (const id of LESSON_PARTS) expect(lessonHtml()).toContain(`id="${id}"`);
    for (const t of ["gen", "num", "agree"] as const) expect(helpHtml(t)).toBeTruthy();
    expect(RULES.scoredIds).toEqual(SCORED.map((a) => a.id));
    expect(SCORED).toHaveLength(11);
  });
});
