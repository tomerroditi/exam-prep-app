import { describe, expect, it, vi } from "vitest";
import { COMPLETE, IS_REFERENT, JOIN, MARK, NUMBER, PAIRS, PASSAGE, PASSAGE_ITEMS, PASSAGE_OPTIONS, SPLIT, STORIES, SYNONYM, WHO, clean, sameTwoWords } from "../../content/referents";
import type { Attempt } from "../../data/types";
import { allLevelsPassed, buildProgress, passedCount } from "../../domain/progress";
import { ACTIVITIES, PARTS, ROUND } from "./config";
import { GENERATORS, mixedQuestions } from "./generators";
import { RULES } from "./rules";

// The strings module starts i18n, which needs a browser. The questions only need distinct texts.
vi.mock("../../content/referents/strings", () => ({ c: (key: string) => key, cList: () => [] }));

const QUIZZES = ["complete", "isref", "synonym", "number", "join"] as const;

describe("the referents content", () => {
  it("marks, in every sentence of part A, words that are in the sentence", () => {
    expect(MARK).toHaveLength(10);
    for (const q of MARK) {
      const words = q.s.split(" ").map(clean);
      expect(q.t.length).toBeGreaterThan(0);
      for (const referent of q.t) expect(words).toContain(referent);
    }
  });

  it("accepts a part B answer with or without the leading ה, and nothing else", () => {
    expect(SPLIT).toHaveLength(7);
    expect(sameTwoWords("הכדור שלו", "  כדור   שלו ")).toBe(true);
    expect(sameTwoWords("הכדור שלו", "הכדור שלה")).toBe(false);
    expect(sameTwoWords("הכדור שלו", "כדורו")).toBe(false);
    const classroom = SPLIT.find((q) => q.w === "כיתתן")!;
    expect([classroom.a, ...(classroom.alt ?? [])].some((a) => sameTwoWords(a, "הכתה שלהן"))).toBe(true);
  });

  it("asks, in part C, about words that are marked in the passage, in the order they appear", () => {
    const marked = [...PASSAGE.matchAll(/\[(.+?)\]/g)].map((m) => m[1]);
    expect(PASSAGE_ITEMS.map((item) => item.w)).toEqual(marked);
    for (const item of PASSAGE_ITEMS) {
      expect(PASSAGE_OPTIONS[item.a]).toBeTruthy();
      expect(PASSAGE).toContain(item.ref);
    }
  });

  it("points, in 'who is it?', at words of the sentence other than the referent", () => {
    for (const q of WHO) {
      const words = q.s.split(" ");
      expect(q.m).toBeLessThan(words.length);
      expect(q.a.length).toBeGreaterThan(0);
      for (const k of q.a) {
        expect(k).toBeLessThan(words.length);
        expect(k).not.toBe(q.m);
      }
    }
  });

  it("has one gap and a right answer among different options in every gap sentence", () => {
    for (const item of [...COMPLETE, ...SYNONYM, ...NUMBER]) {
      expect(item.s.split("{}")).toHaveLength(2);
      expect(item.o[item.a]).toBeTruthy();
      expect(new Set(item.o).size).toBe(item.o.length);
    }
    for (const item of JOIN) expect(new Set(item.o).size).toBe(3);
    for (const item of IS_REFERENT) expect(item.s.match(/\{.+?\}/g)).toHaveLength(1);
  });

  it("has eight memory pairs and stories with three different choices in every gap", () => {
    expect(PAIRS).toHaveLength(8);
    expect(new Set(PAIRS.flat()).size).toBe(16);
    for (const story of STORIES) {
      const gaps = [...story.p.matchAll(/\[\[(.+?)\]\]/g)];
      expect(gaps.length).toBeGreaterThan(0);
      for (const [, gap] of gaps) expect(new Set(gap.split("|")).size).toBe(3);
    }
  });
});

describe("the referents questions", () => {
  it("builds rounds of eight whose answer is one of the different options", () => {
    for (const id of QUIZZES)
      for (let n = 0; n < 20; n++) {
        const round = GENERATORS[id]();
        expect(round).toHaveLength(ROUND);
        expect(new Set(round.map((q) => q.key)).size).toBe(ROUND);
        for (const q of round) {
          expect(q.opts).toContain(q.ans);
          expect(new Set(q.opts).size).toBe(q.opts.length);
          expect(q.after).not.toContain("undefined");
        }
      }
  });

  it("mixes a bonus round of the size asked, without a repeat", () => {
    for (const count of [9, 10])
      for (let n = 0; n < 20; n++) {
        const round = mixedQuestions(0, count);
        expect(round).toHaveLength(count);
        expect(new Set(round.map((q) => q.key)).size).toBe(count);
      }
  });
});

describe("the referents rules", () => {
  let n = 0;
  const attempt = (activityId: string, score: number): Attempt => ({ id: String(++n), studentId: "s", unitId: "u", activityId, level: 0, score, correct: 0, total: 0, topics: {}, createdAt: "2026-01-01T00:00:00Z" });

  it("has one level, finished by the three parts of the worksheet", () => {
    expect(RULES.levelCount).toBe(1);
    expect(RULES.scoredIds).toEqual(["mark", "split", "passage"]);
    expect(RULES.need).toBe(3);
    expect(allLevelsPassed(buildProgress(PARTS.map((id) => attempt(id, 70)), RULES), RULES)).toBe(true);
  });

  it("saves the extra games without counting them toward finishing", () => {
    const games = ACTIVITIES.filter((a) => a.scored && !PARTS.includes(a.id));
    expect(games).toHaveLength(8);
    const p = buildProgress(games.map((a) => attempt(a.id, 100)), RULES);
    expect(passedCount(p, 0, RULES)).toBe(0);
    expect(allLevelsPassed(p, RULES)).toBe(false);
    expect(p.best[0].memory).toBe(100);
  });
});
