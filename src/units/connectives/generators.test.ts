import { describe, expect, it, vi } from "vitest";
import { CATS, FILL, MAIN, READ, WORDS, around, categoryOf, joins, shown } from "../../content/connectives";
import { CLASSIFY_ROUND, LEVEL_COUNT, ROUND } from "./config";
import { GENERATORS, connectivesArcade, mixedQuestions } from "./generators";
import { RULES } from "./rules";

// The strings module starts i18n, which needs a browser. The questions only need distinct texts.
vi.mock("../../content/connectives/strings", () => ({ c: (key: string) => key, cList: () => [] }));

const LEVELS = Array.from({ length: LEVEL_COUNT }, (_, i) => i);
const GROUPS = MAIN.map((k) => CATS[k].n);

describe("the connectives content", () => {
  it("has a full round of sentences and two passages at every level", () => {
    for (const level of LEVELS) {
      expect(FILL[level].length).toBeGreaterThanOrEqual(ROUND);
      expect(FILL[level].filter((x) => x.c !== "example").length).toBeGreaterThanOrEqual(ROUND);
      expect(READ[level]).toHaveLength(2);
      for (const passage of READ[level]) {
        expect(passage.q.length).toBeGreaterThan(0);
        expect(passage.p).toMatch(/\[\[.+?\|.+?\]\]/);
      }
    }
  });

  it("gives every sentence one slot, a known group and distractors that differ from the answer", () => {
    for (const item of FILL.flat()) {
      expect(item.s.split("{}")).toHaveLength(2);
      expect(CATS[item.c]).toBeDefined();
      expect(item.d).not.toContain(item.a);
      expect(item.d.length).toBeGreaterThan(0);
    }
  });

  it("knows the group of every connective a passage asks for", () => {
    for (const passage of READ.flat())
      for (const [, slot] of passage.p.matchAll(/\[\[(.+?)\]\]/g)) expect(categoryOf(slot.split("|")[0])).toBeDefined();
  });

  it("attaches a joining connective to the next word", () => {
    expect(joins("כש")).toBe(true);
    expect(joins("אבל")).toBe(false);
    expect(joins("בניגוד ל")).toBe(true);
    expect(shown("כש")).toBe("כש...");
    expect(around("יצאנו {}ירד גשם.", "כש")).toEqual({ before: "יצאנו ", after: "ירד גשם.", gap: "" });
    expect(around("יצאנו {}ירד גשם.", "אבל").gap).toBe(" ");
    expect(around("ירד גשם {}, יצאנו.", "אבל").gap).toBe("");
  });
});

describe("the connectives questions", () => {
  it("builds a round whose answer is always one of the options", () => {
    for (const level of LEVELS)
      for (const id of ["fill", "relation", "classify", "tf"] as const) {
        const round = GENERATORS[id](level);
        expect(round).toHaveLength(id === "classify" ? CLASSIFY_ROUND : ROUND);
        for (const q of round) {
          expect(q.opts).toContain(q.ans);
          expect(new Set(q.opts).size).toBe(q.opts.length);
          expect(CATS[q.topic]).toBeDefined();
        }
      }
  });

  it("asks about the six main groups, never about the example group", () => {
    for (const level of LEVELS)
      for (const q of [...GENERATORS.relation(level), ...GENERATORS.classify(level)]) {
        expect(q.opts).toEqual(GROUPS);
        expect(q.topic).not.toBe("example");
      }
  });

  it("classifies words of the level first, and fills up from easier levels", () => {
    const own = (level: number) => WORDS.filter((w) => w.l === level && w.c !== "example").map((w) => w.w);
    for (const level of LEVELS) {
      const asked = GENERATORS.classify(level).map((q) => q.word);
      const allowed = WORDS.filter((w) => w.l <= level).map((w) => w.w);
      for (const word of asked) expect(allowed).toContain(word);
      if (own(level).length < CLASSIFY_ROUND) for (const word of own(level)) expect(asked).toContain(word);
    }
  });

  it("mixes a bonus round of the size asked, without a repeat", () => {
    for (const level of LEVELS)
      for (const count of [9, 10]) {
        const round = mixedQuestions(level, count);
        expect(round).toHaveLength(count);
        expect(new Set(round.map((q) => q.key)).size).toBe(count);
      }
  });

  it("counts five scored activities, three to open a level", () => {
    expect(RULES.scoredIds).toEqual(["monster", "fishing", "race", "wheel", "escape", "fill", "classify", "relation", "tf", "read"]);
    expect(RULES.need).toBe(3);
    expect(RULES.stars).toEqual([6, 9]);
    expect(RULES.blockRepeats).toBe(true);
  });
});

describe("the connectives games", () => {
  const valid = (q: { opts: string[]; ans: string; after: string; topic: string }) => {
    expect(q.opts).toContain(q.ans);
    expect(new Set(q.opts).size).toBe(q.opts.length);
    expect(q.opts.join() + q.after).not.toContain("undefined");
    expect(CATS[q.topic as keyof typeof CATS]).toBeDefined();
  };

  it("gives the monster a wrong connective to fix, and the race quick questions", () => {
    for (const level of LEVELS)
      for (let n = 0; n < 20; n++) {
        for (const q of connectivesArcade.fix(level, 14)) {
          valid(q);
          expect(q.say).toContain("bad-w");
        }
        const race = connectivesArcade.race(level, 14);
        // The race is won at ten right answers; the easy level has fewer sentences to draw on.
        expect(race.length).toBeGreaterThanOrEqual(10);
        race.forEach(valid);
      }
  });

  it("fills three fishing rounds of ten words, tallied under the group fished for", () => {
    for (const level of LEVELS)
      for (let n = 0; n < 20; n++) {
        const rounds = connectivesArcade.fish(level);
        expect(rounds).toHaveLength(3);
        for (const round of rounds) {
          expect(round.list).toHaveLength(10);
          expect(round.list.every((f) => f && f.w)).toBe(true);
          expect(CATS[round.help as keyof typeof CATS].n).toBe(round.title);
        }
      }
  });

  it("stops the wheel on a group and asks for one of its words", () => {
    for (const level of LEVELS)
      for (let n = 0; n < 20; n++)
        for (const spin of connectivesArcade.wheel(level)) {
          expect((connectivesArcade.wheelLabels as string[])[spin.g]).toBe(spin.chips[0][0]);
          valid(spin.q);
        }
  });

  it("has four locks in the escape room, each with questions", () => {
    expect(connectivesArcade.locks).toHaveLength(4);
    for (const level of LEVELS) for (const lock of connectivesArcade.locks) expect(lock(level).length).toBeGreaterThan(1);
  });
});
