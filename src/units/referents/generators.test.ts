import { describe, expect, it } from "vitest";
import { BANK, MARK, READ, cleanW, memoryScore, possessives, refIdx, sameTwoWords, strip } from "../../content/referents";
import { LEVEL_COUNT } from "./config";
import { GENERATORS, mixedQuestions, referentsArcade } from "./generators";
import { RULES } from "./rules";

const LEVELS = Array.from({ length: LEVEL_COUNT }, (_, i) => i);
const QUIZZES = ["fill", "isit", "syn", "num", "join"] as const;
const rounds = (id: (typeof QUIZZES)[number], level: number) => Array.from({ length: 30 }, () => GENERATORS[id](level));
const valid = (q: { opts: string[]; ans: string; after: string }) => {
  expect(q.opts).toContain(q.ans);
  expect(q.opts.length).toBeGreaterThanOrEqual(2);
  expect(new Set(q.opts).size).toBe(q.opts.length);
  expect(q.opts.join() + q.after).not.toContain("undefined");
};

describe("the referents content", () => {
  it("finds, in the first sentence, the word each referent means", () => {
    for (const level of LEVELS) {
      expect(BANK[level].length).toBeGreaterThan(7);
      for (const item of BANK[level]) {
        expect(item[1]).toMatch(/\{.+?\}/);
        expect(refIdx(item).length).toBeGreaterThan(0);
      }
    }
  });

  it("marks referents that are in their sentence", () => {
    for (const level of LEVELS)
      for (const [sentence, referents] of MARK[level]) {
        const words = sentence.split(" ").map(cleanW);
        for (const r of referents.split(",")) expect(words).toContain(strip(r.trim()));
      }
  });

  it("has two passages with slots and questions at every level", () => {
    for (const level of LEVELS) {
      expect(READ[level]).toHaveLength(2);
      for (const passage of READ[level]) {
        expect(passage.p).toMatch(/\[\[.+?\|.+?\]\]/);
        expect(passage.q.length).toBeGreaterThan(0);
      }
    }
  });

  it("splits possessives into two words, and accepts the answer without the article", () => {
    for (const level of LEVELS) {
      const pairs = possessives(level, 6);
      expect(pairs).toHaveLength(6);
      for (const p of pairs) expect(p.full.split(" ")).toHaveLength(2);
    }
    expect(sameTwoWords("  הכובע   שלו ", "כובע שלו")).toBe(true);
    expect(sameTwoWords("הכובע שלה", "הכובע שלו")).toBe(false);
  });

  it("scores the memory game by its tries, between 40 and 100", () => {
    expect(memoryScore(6)).toBe(100);
    expect(memoryScore(14)).toBe(80);
    expect(memoryScore(40)).toBe(40);
  });
});

describe("the referents questions", () => {
  it("builds rounds whose answer is one of its different options", () => {
    for (const level of LEVELS)
      for (const id of QUIZZES)
        for (const round of rounds(id, level)) {
          expect(round.length).toBeGreaterThan(0);
          round.forEach(valid);
        }
  });

  it("mixes a bonus round of the size asked, without a repeat", () => {
    for (const level of LEVELS) {
      const round = mixedQuestions(level, 10);
      expect(round).toHaveLength(10);
      expect(new Set(round.map((q) => q.key)).size).toBe(10);
    }
  });

  it("counts fifteen scored activities, three to open a level, and greys repeats", () => {
    expect(RULES.scoredIds).toHaveLength(15);
    expect(RULES.need).toBe(3);
    expect(RULES.stars).toEqual([6, 9]);
    expect(RULES.blockRepeats).toBe(true);
  });
});

describe("the referents games", () => {
  it("gives the monster mistakes to fix and the race questions", () => {
    for (const level of LEVELS)
      for (let n = 0; n < 10; n++) {
        for (const q of referentsArcade.fix(level, 14)) {
          valid(q);
          expect(q.say).toContain("bad-w");
        }
        const race = referentsArcade.race(level, 14);
        expect(race.length).toBeGreaterThanOrEqual(10);
        race.forEach(valid);
      }
  });

  it("fills three fishing rounds with fish to catch", () => {
    for (const level of LEVELS) {
      const fish = referentsArcade.fish(level);
      expect(fish).toHaveLength(3);
      for (const round of fish) expect(round.list.some((f) => f.ok)).toBe(true);
    }
  });

  it("asks a question for each spin of the wheel, and has four locks", () => {
    for (const level of LEVELS) for (const spin of referentsArcade.wheel(level)) valid(spin.q);
    expect(referentsArcade.locks).toHaveLength(4);
    for (const level of LEVELS) for (const lock of referentsArcade.locks) lock(level).forEach(valid);
  });
});
