import { describe, expect, it } from "vitest";
import { GAME, GEN, LESSON_PARTS, READ, helpHtml, lessonHtml, memoryPairs, memoryScore, trainRound } from "../../content/numbers";
import { LEVEL_COUNT } from "./config";
import { GENERATORS, mixedQuestions, numbersArcade } from "./generators";
import { RULES } from "./rules";

const LEVELS = Array.from({ length: LEVEL_COUNT }, (_, i) => i);
const QUIZZES = ["count", "place", "fill", "gender", "use", "num", "phrase"] as const;
const valid = (q: { opts: string[]; ans: string; after: string }) => {
  expect(q.opts).toContain(q.ans);
  expect(q.opts.length).toBeGreaterThanOrEqual(2);
  expect(new Set(q.opts).size).toBe(q.opts.length);
  expect(q.opts.join() + q.after).not.toContain("undefined");
};

describe("the numbers content", () => {
  it("has four passages with slots and two questions at every level", () => {
    for (const level of LEVELS) {
      expect(READ[level]).toHaveLength(4);
      for (const passage of READ[level]) {
        expect(passage.p).toMatch(/\[\[.+?\|.+?\]\]/);
        expect(passage.q).toHaveLength(2);
      }
    }
  });

  it("builds her trains and memory rounds", () => {
    for (const level of LEVELS)
      for (let n = 0; n < 10; n++) {
        const train = trainRound(level);
        expect(train).toHaveLength(10);
        for (const t of train) {
          expect(t.opts.filter((o) => o.ok)).toHaveLength(1);
          expect(t.top + t.after + t.opts.map((o) => o.html).join()).not.toContain("undefined");
        }
        const pairs = memoryPairs(level);
        expect(pairs).toHaveLength(6);
        expect(new Set(pairs.flat()).size).toBe(12);
      }
    expect(memoryScore(9)).toBe(100);
  });

  it("has the lesson's cards and an explanation for every topic", () => {
    const html = lessonHtml();
    for (const id of LESSON_PARTS) expect(html).toContain(`id="${id}"`);
    expect(html).not.toContain("undefined");
    expect(html).not.toMatch(/class="(kinds|num)[" ]/);
    for (const topic of ["form", "gen", "ord", "use"] as const) expect(helpHtml(topic).length).toBeGreaterThan(100);
  });
});

describe("the numbers questions", () => {
  it("asks valid questions in every quiz at every level", () => {
    for (const level of LEVELS)
      for (const id of QUIZZES)
        for (let n = 0; n < 10; n++) {
          const qs = GENERATORS[id](level);
          expect(qs.length).toBeGreaterThanOrEqual(8);
          qs.forEach(valid);
        }
  });

  it("feeds the five shared games", () => {
    for (const level of LEVELS) {
      const fix = numbersArcade.fix(level, 14);
      expect(fix).toHaveLength(14);
      fix.forEach((q) => {
        valid(q);
        expect(q.say).toContain("bad-w");
      });
      numbersArcade.race(level, 14).forEach(valid);
      for (const r of numbersArcade.fish(level)) expect(r.list.filter((f) => f.ok)).toHaveLength(5);
      const labels = (numbersArcade.wheelLabels as (L: number) => string[])(level);
      const plan = numbersArcade.wheel(level);
      expect(plan).toHaveLength(labels.length);
      for (const spin of plan) {
        expect(labels[spin.g]).toBe(spin.chips[0][0]);
        valid(spin.q);
      }
      for (const lock of numbersArcade.locks) lock(level).forEach(valid);
    }
    expect(GAME.mons).toHaveLength(3);
    expect(GEN.fix(0, 3)).toHaveLength(3);
  });

  it("mixes rounds without repeats, and counts every scored task", () => {
    for (const level of LEVELS) {
      const qs = mixedQuestions(level, 10);
      expect(qs).toHaveLength(10);
      expect(new Set(qs.map((q) => q.key)).size).toBe(10);
    }
    expect(RULES.scoredIds).toHaveLength(13);
  });
});
