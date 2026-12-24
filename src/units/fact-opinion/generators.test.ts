import { describe, expect, it } from "vitest";
import { BASKET, LESSON_PARTS, READ, asmRound, basketBag, basketSlots, chatRound, helpHtml, lessonHtml, memoryPairs, memoryScore, newsRound, shopRound, spotRound } from "../../content/fact-opinion";
import { LEVEL_COUNT, SCORED } from "./config";
import { GENERATORS, factOpinionArcade, mixedQuestions } from "./generators";
import { RULES } from "./rules";

const LEVELS = Array.from({ length: LEVEL_COUNT }, (_, i) => i);
const QUIZZES = ["fo", "sig", "hk", "arg", "race"] as const;
const valid = (q: { opts: string[]; ans: string; after: string }) => {
  expect(q.opts).toContain(q.ans);
  expect(new Set(q.opts).size).toBe(q.opts.length);
  expect(q.after).toBeTruthy();
};

describe("fact-and-opinion unit", () => {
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

  it("feeds the monster, the escape room and the wheel", () => {
    for (const L of LEVELS) {
      const fix = factOpinionArcade.fix(L, 14);
      expect(fix).toHaveLength(14);
      fix.forEach((q) => {
        expect(q.say).toBeTruthy();
        valid(q);
      });
      factOpinionArcade.locks.forEach((lock) => expect(lock(L).length).toBeGreaterThan(1));
      const labels = typeof factOpinionArcade.wheelLabels === "function" ? factOpinionArcade.wheelLabels(L) : factOpinionArcade.wheelLabels;
      expect(factOpinionArcade.wheel(L)).toHaveLength(labels.length);
    }
  });

  it("has one opinion to find in each passage of the flashlight", () => {
    for (const L of LEVELS) {
      const steps = spotRound(L);
      expect(steps.length).toBeGreaterThan(0);
      steps.forEach((s) => {
        expect(s.opts).toHaveLength(3);
        expect(s.opts.filter((o) => o.ok)).toHaveLength(1);
      });
    }
  });

  it("builds the newspaper, the class chat, the supermarket and the assembly with one right answer each", () => {
    for (const L of LEVELS) {
      const rounds = [newsRound(L), chatRound(L), shopRound(L), asmRound(L)];
      expect(rounds.map((r) => r.length)).toEqual([8, 6, 8, 6]);
      for (const round of rounds)
        round.forEach((q) => {
          expect(q.opts.filter((o) => o === q.ans)).toHaveLength(1);
          expect(["fo", "sig", "hk", "arg"]).toContain(q.topic);
          expect(q.after).toBeTruthy();
        });
      newsRound(L).forEach((q) => expect(q.opts).toEqual(["עובדה", "דעה"]));
      chatRound(L).forEach((q) => expect(q.opts).toHaveLength(q.c.m.length));
      asmRound(L).forEach((q) => expect(q.opts).toHaveLength(q.ms.length));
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
    for (const t of ["fo", "sig", "hk", "arg"] as const) expect(helpHtml(t)).toBeTruthy();
    expect(RULES.scoredIds).toEqual(SCORED.map((a) => a.id));
    expect(SCORED).toHaveLength(13);
  });
});
