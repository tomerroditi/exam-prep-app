import { describe, expect, it } from "vitest";
import { COMMA_SENTENCES, GAME, GEN, LESSON_PARTS, READ, STORM, commaWhy, helpHtml, lessonHtml, memoryPairs, memoryScore, signName, stormSlots, voiceRound } from "../../content/punctuation";
import { LEVEL_COUNT } from "./config";
import { GENERATORS, mixedQuestions, punctuationArcade } from "./generators";
import { RULES } from "./rules";

const LEVELS = Array.from({ length: LEVEL_COUNT }, (_, i) => i);
const QUIZZES = ["miss", "speech", "twist", "situ", "role", "sign", "name", "shape"] as const;
const valid = (q: { opts: string[]; ans: string; after: string }) => {
  expect(q.opts).toContain(q.ans);
  expect(q.opts.length).toBeGreaterThanOrEqual(2);
  expect(new Set(q.opts).size).toBe(q.opts.length);
  expect(q.opts.join() + q.after).not.toContain("undefined");
};

describe("the punctuation content", () => {
  it("has eight passages with sign slots and questions at every level", () => {
    for (const level of LEVELS) {
      expect(READ[level]).toHaveLength(8);
      for (const passage of READ[level]) {
        expect(passage.p).toMatch(/\[\[\S+ .+?\|.+?\]\]/);
        expect(passage.q.length).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it("builds her voice director, comma and storm rounds", () => {
    for (const level of LEVELS) {
      for (let n = 0; n < 10; n++) {
        const voice = voiceRound(level);
        expect(voice).toHaveLength(10);
        for (const v of voice) {
          expect(v.opts).toHaveLength(3);
          expect(v.opts.filter((o) => o.ok)).toHaveLength(1);
          expect(v.top + v.after).not.toContain("undefined");
        }
      }
      expect(COMMA_SENTENCES[level]).toHaveLength(10);
      for (const s of COMMA_SENTENCES[level]) {
        expect(s).toContain(",");
        expect(commaWhy(s).length).toBeGreaterThan(10);
      }
      expect(STORM[level]).toHaveLength(5);
      for (const x of STORM[level]) {
        const slots = stormSlots(x.p);
        expect(slots.length).toBeGreaterThanOrEqual(5);
        for (const z of slots) expect(signName(z.a)).toBeTruthy();
      }
      const pairs = memoryPairs(level);
      expect(pairs).toHaveLength(6);
      expect(new Set(pairs.flat()).size).toBe(12);
    }
    expect(memoryScore(9)).toBe(100);
    expect(memoryScore(40)).toBe(40);
  });

  it("has the lesson's cards and an explanation for every topic", () => {
    const html = lessonHtml();
    for (const id of LESSON_PARTS) expect(html).toContain(`id="${id}"`);
    expect(html).not.toContain("undefined");
    expect(html).not.toMatch(/class="kinds[" ]/);
    for (const topic of ["end", "comma", "quote", "all"] as const) expect(helpHtml(topic).length).toBeGreaterThan(100);
  });
});

describe("the punctuation questions", () => {
  it("asks valid questions in every quiz at every level", () => {
    for (const level of LEVELS)
      for (const id of QUIZZES)
        for (let n = 0; n < 10; n++) {
          const qs = GENERATORS[id](level);
          expect(qs.length).toBeGreaterThanOrEqual(6);
          qs.forEach(valid);
        }
  });

  it("feeds the five shared games", () => {
    for (const level of LEVELS) {
      const fix = punctuationArcade.fix(level, 14);
      expect(fix).toHaveLength(14);
      fix.forEach((q) => {
        valid(q);
        expect(q.say).toContain("bad-w");
      });
      punctuationArcade.race(level, 14).forEach(valid);
      for (const r of punctuationArcade.fish(level)) expect(r.list.filter((f) => f.ok)).toHaveLength(5);
      const labels = (punctuationArcade.wheelLabels as (L: number) => string[])(level);
      const plan = punctuationArcade.wheel(level);
      expect(plan).toHaveLength(labels.length);
      for (const spin of plan) {
        expect(labels[spin.g]).toBe(spin.chips[0][0]);
        valid(spin.q);
      }
      for (const lock of punctuationArcade.locks) lock(level).forEach(valid);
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
    expect(RULES.scoredIds).toHaveLength(14);
  });
});
