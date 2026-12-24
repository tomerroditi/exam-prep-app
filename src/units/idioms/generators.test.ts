import { describe, expect, it } from "vitest";
import { BASKET, LESSON_PARTS, READ, balloonRound, basketBag, basketSlots, frogRound, helpHtml, holeText, kindRound, lessonHtml, matchBoards, memoryPairs, memoryScore } from "../../content/idioms";
import { LEVEL_COUNT, SCORED } from "./config";
import { GENERATORS, idiomsArcade, mixedQuestions } from "./generators";
import { RULES } from "./rules";

const LEVELS = Array.from({ length: LEVEL_COUNT }, (_, i) => i);
const QUIZZES = ["ctx", "idi", "fill", "prv", "type", "lit", "race"] as const;
const valid = (q: { opts: string[]; ans: string; after: string }) => {
  expect(q.opts).toContain(q.ans);
  expect(new Set(q.opts).size).toBe(q.opts.length);
  expect(q.after).toBeTruthy();
};

describe("idioms unit", () => {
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
      expect(new Set(qs.map((q) => q.key)).size).toBe(8);
    }
  });

  it("feeds the monster and the escape room", () => {
    for (const L of LEVELS) {
      idiomsArcade.fix(L, 14).forEach((q) => {
        expect(q.say).toContain("bad-w");
        valid(q);
      });
      idiomsArcade.locks.forEach((lock) => expect(lock(L).length).toBeGreaterThan(1));
    }
  });

  it("has one right door in each sentence", () => {
    for (const L of LEVELS) {
      expect(kindRound(L)).toHaveLength(8);
      kindRound(L).forEach((s) => expect(s.opts.filter((o) => o.ok)).toHaveLength(1));
    }
  });

  it("gives the frog three pads and the balloons four, one of them right", () => {
    for (const L of LEVELS) {
      for (const [round, n] of [[frogRound(L), 3], [balloonRound(L), 4]] as const) {
        expect(round).toHaveLength(8);
        round.forEach((q) => {
          expect(q.opts).toHaveLength(n);
          expect(q.m).toBeTruthy();
          expect(new Set(q.opts).size).toBe(n);
          expect(q.opts.filter((o) => o === q.a)).toHaveLength(1);
        });
      }
      balloonRound(L).forEach((q) => expect(holeText(q)).toContain("blank"));
      const boards = matchBoards(L);
      expect(boards.map(([k]) => k)).toEqual(["i", "p"]);
      expect(boards.map(([, pairs]) => pairs.length)).toEqual([5, 4]);
      boards.forEach(([, pairs]) => expect(new Set(pairs.map((p) => p[1])).size).toBe(pairs.length));
    }
  });

  it("puts every missing word in the basket, and two spare words above the easy level", () => {
    for (const L of LEVELS)
      for (const x of BASKET[L]) {
        const sl = basketSlots(x.p);
        const bag = basketBag(L, x.p);
        expect(bag.length).toBe(sl.length + (L ? 2 : 0));
        sl.forEach((w) => expect(bag).toContain(w));
      }
  });

  it("has passages, pairs, a lesson and help", () => {
    for (const L of LEVELS) {
      expect(READ[L]).toHaveLength(5);
      expect(memoryPairs(L)).toHaveLength(6);
    }
    expect(memoryScore(9)).toBe(100);
    for (const id of LESSON_PARTS) expect(lessonHtml()).toContain(`id="${id}"`);
    for (const t of ["idi", "prv", "lit"] as const) expect(helpHtml(t)).toBeTruthy();
    expect(RULES.scoredIds).toEqual(SCORED.map((a) => a.id));
    expect(SCORED).toHaveLength(13);
  });
});
