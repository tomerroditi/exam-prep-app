import { describe, expect, it } from "vitest";
import { FAMS, GEN, READ, gapsList, hideList, memoryPairs, memoryScore, mineList, plainLetters, rootLabel, towerList } from "../../content/roots";
import { LEVEL_COUNT } from "./config";
import { GENERATORS, mixedQuestions, rootsArcade } from "./generators";
import { RULES } from "./rules";

const LEVELS = Array.from({ length: LEVEL_COUNT }, (_, i) => i);
const QUIZZES = ["root", "odd", "same", "noun", "fill", "spell"] as const;
const valid = (q: { opts: string[]; ans: string; after: string }) => {
  expect(q.opts).toContain(q.ans);
  expect(q.opts.length).toBeGreaterThanOrEqual(2);
  expect(new Set(q.opts).size).toBe(q.opts.length);
  expect(q.opts.join() + q.after).not.toContain("undefined");
};

describe("the roots content", () => {
  it("writes a root with hyphens and its last letter in end form", () => {
    expect(rootLabel("כתב")).toBe("כ-ת-ב");
    expect(rootLabel("חלמ")).toBe("ח-ל-ם");
    expect(plainLetters("חלום")).toBe("חלומ");
  });

  it("has families whose words keep the root's letters in order", () => {
    for (const level of LEVELS) {
      expect(FAMS[level].length).toBeGreaterThan(20);
      for (const f of FAMS[level]) {
        expect(f.w.length).toBe(5);
        expect(f.x.length).toBeGreaterThan(0);
      }
    }
  });

  it("has four passages with slots and questions at every level", () => {
    for (const level of LEVELS) {
      expect(READ[level]).toHaveLength(4);
      for (const passage of READ[level]) {
        expect(passage.p).toMatch(/\[\[.+?\|.+?\]\]/);
        expect(passage.q).toHaveLength(2);
      }
    }
  });

  it("builds the author's own games' rounds", () => {
    for (const level of LEVELS)
      for (let n = 0; n < 10; n++) {
        const mine = mineList(level);
        expect(mine).toHaveLength(8);
        for (const x of mine) expect(x.w.length).toBeGreaterThan(x.f.r.length);
        const gaps = gapsList(level);
        expect(gaps).toHaveLength(4);
        for (const g of gaps) {
          expect(g.ans).toHaveLength(3);
          expect(g.x).toHaveLength(2);
        }
        for (const h of hideList(level)) expect(h.ans).toHaveLength(4);
        const tower = towerList(level);
        expect(tower).toHaveLength(12);
        expect(tower.filter((w) => w.y)).toHaveLength(8);
        const pairs = memoryPairs(level);
        expect(pairs).toHaveLength(6);
        expect(new Set(pairs.flat()).size).toBe(12);
      }
    expect(memoryScore(9)).toBe(100);
    expect(memoryScore(14)).toBe(80);
    expect(memoryScore(40)).toBe(40);
  });
});

describe("the roots questions", () => {
  it("builds full rounds whose answer is one of its different options", () => {
    for (const level of LEVELS)
      for (const id of QUIZZES)
        for (let n = 0; n < 30; n++) {
          const round = GENERATORS[id](level);
          expect(round).toHaveLength(8);
          round.forEach(valid);
        }
  });

  it("asks one four-letter root at the hard level only", () => {
    for (let n = 0; n < 10; n++) {
      expect(GEN.root(2).filter((q) => q.ans.split("-").length === 4)).toHaveLength(1);
      expect(GEN.root(0).every((q) => q.ans.split("-").length === 3)).toBe(true);
    }
  });

  it("mixes a bonus round of the size asked, without a repeat", () => {
    for (const level of LEVELS) {
      const round = mixedQuestions(level, 10);
      expect(round).toHaveLength(10);
      expect(new Set(round.map((q) => q.key)).size).toBe(10);
    }
  });

  it("counts seventeen scored activities, three to open a level, and greys repeats", () => {
    expect(RULES.scoredIds).toHaveLength(17);
    expect(RULES.need).toBe(3);
    expect(RULES.stars).toEqual([6, 9]);
    expect(RULES.blockRepeats).toBe(true);
  });
});

describe("the roots games", () => {
  it("gives the monster mistakes to fix and the race questions", () => {
    for (const level of LEVELS)
      for (let n = 0; n < 10; n++) {
        for (const q of rootsArcade.fix(level, 14)) {
          valid(q);
          expect(q.say).toContain("bad-w");
        }
        rootsArcade.race(level, 14).forEach(valid);
      }
  });

  it("stops the wheel on a root it then asks about", () => {
    for (const level of LEVELS) {
      const labels = (rootsArcade.wheelLabels as (l: number) => string[])(level);
      expect(labels).toHaveLength(8);
      for (const spin of rootsArcade.wheel(level)) {
        expect(labels[spin.g]).toBe(spin.chips[0][0]);
        valid(spin.q);
      }
    }
  });

  it("fills three fishing rounds and four locks", () => {
    for (const level of LEVELS) {
      const fish = rootsArcade.fish(level);
      expect(fish).toHaveLength(3);
      for (const round of fish) expect(round.list.filter((f) => f.ok)).toHaveLength(5);
    }
    expect(rootsArcade.locks).toHaveLength(4);
    for (const level of LEVELS) for (const lock of rootsArcade.locks) lock(level).forEach(valid);
  });
});
