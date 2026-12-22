import { describe, expect, it } from "vitest";
import { BASKET, GAME, LESSON_PARTS, READ, basketBag, basketSlots, helpHtml, kindRound, lessonHtml, memoryPairs, memoryScore, spotRound } from "../../content/adjectives";
import { LEVEL_COUNT, SCORED } from "./config";
import { GENERATORS, adjectivesArcade, mixedQuestions } from "./generators";
import { RULES } from "./rules";

const LEVELS = Array.from({ length: LEVEL_COUNT }, (_, i) => i);
const QUIZZES = ["fill", "def", "kindq", "cat", "phrase", "opp"] as const;
const valid = (q: { opts: string[]; ans: string; after: string }) => {
  expect(q.opts).toContain(q.ans);
  expect(new Set(q.opts).size).toBe(q.opts.length);
  expect(q.after).toBeTruthy();
};

describe("adjectives unit", () => {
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
      adjectivesArcade.fix(L, 14).forEach((q) => expect(q.say).toContain("bad-w"));
      expect(adjectivesArcade.race(L, 14)).toHaveLength(14);
      for (const r of GAME.fish(L)) expect(r.list.filter((f) => f.ok)).toHaveLength(5);
      const labels = adjectivesArcade.wheelLabels(L);
      const wheel = adjectivesArcade.wheel(L);
      expect(wheel).toHaveLength(labels.length);
      wheel.forEach((s) => expect(labels[s.g]).toBe(s.chips[0][0]));
      adjectivesArcade.locks.forEach((lock) => expect(lock(L).length).toBeGreaterThan(1));
    }
  });

  it("has one right door and one adjective to find in each sentence", () => {
    for (const L of LEVELS) {
      expect(kindRound(L)).toHaveLength(10);
      expect(spotRound(L)).toHaveLength(8);
      [...kindRound(L), ...spotRound(L)].forEach((s) => expect(s.opts.filter((o) => o.ok)).toHaveLength(1));
    }
  });

  it("puts every missing adjective in the basket, and two spare forms above the easy level", () => {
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
      expect(memoryPairs(L)).toHaveLength(6);
    }
    expect(memoryScore(9)).toBe(100);
    for (const id of LESSON_PARTS) expect(lessonHtml()).toContain(`id="${id}"`);
    for (const t of ["id", "agree", "def"] as const) expect(helpHtml(t)).toBeTruthy();
    expect(RULES.scoredIds).toEqual(SCORED.map((a) => a.id));
    expect(SCORED).toHaveLength(12);
  });
});
