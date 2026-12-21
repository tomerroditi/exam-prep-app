import { describe, expect, it, vi } from "vitest";
import { ALL_IDX, NAMES, PRES_IDX, PRON, READ, T, VERBS } from "../../content/persons";
import { LEVEL_COUNT } from "./config";
import { GENERATORS, mixedQuestions, personsArcade } from "./generators";
import { RULES } from "./rules";

// The strings module starts i18n, which needs a browser. The questions only need distinct texts:
// a key with its variables stands in for the sentence.
vi.mock("../../content/persons/strings", () => ({
  c: (key: string, vars?: Record<string, unknown>) => (vars ? `${key}:${Object.values(vars).join("|")}` : key),
  cList: () => [],
}));
// The explanations are HTML built from the same data; the questions never read them.
vi.mock("../../content/persons/help.raw", () => ({ HELP: {}, conjTable: () => "" }));

/** Questions per round, in the author's generators. */
const ROUND = 8;
const LEVELS = Array.from({ length: LEVEL_COUNT }, (_, i) => i);
const QUIZZES = ["who", "tense", "fill", "command", "tf"] as const;
/** Random rounds: build each a few times so a rare bad draw shows up. */
const rounds = (id: (typeof QUIZZES)[number], level: number) => Array.from({ length: 30 }, () => GENERATORS[id](level));

describe("the persons content", () => {
  it("conjugates every verb for every pronoun", () => {
    expect(PRON).toHaveLength(10);
    for (const v of VERBS) {
      for (const tense of ["past", "pres", "fut"] as const) {
        expect(v.f[tense]).toHaveLength(10);
        for (const form of v.f[tense]) expect(form.length).toBeGreaterThan(2);
      }
      expect(Object.keys(v.f.imp).map(Number)).toEqual([1, 2, 6, 7]);
    }
  });

  it("conjugates a regular verb the way the lesson's table shows it", () => {
    const write = VERBS.find((v) => v.r === "כתב")!;
    expect(write.f.past.slice(0, 5)).toEqual(["כתבתי", "כתבת", "כתבת", "כתב", "כתבה"]);
    expect(write.f.pres[1]).toBe("כותב");
    expect(write.f.pres[2]).toBe("כותבת");
    expect(write.f.fut[0]).toBe("אכתוב");
    expect(write.f.fut[2]).toBe("תכתבי");
    expect(write.f.imp[1]).toBe("כתוב");
    // A verb whose future takes "a" (ילמד), and a final letter in its end form.
    const learn = VERBS.find((v) => v.r === "למד")!;
    expect(learn.f.fut[3]).toBe("ילמד");
    const guard = VERBS.find((v) => v.r === "שמר")!;
    expect(guard.f.past[3]).toBe("שמר");
    expect(VERBS.find((v) => v.r === "זרק")!.f.pres[1]).toBe("זורק");
  });

  it("starts every future form with one of the letters א, י, ת, נ", () => {
    for (const v of VERBS) for (const form of v.f.fut) expect("איתנ").toContain(form[0]);
  });

  it("has a name to speak to for every imperative form, and time words for every tense", () => {
    for (const i of [1, 2, 6, 7]) expect(NAMES[i].length).toBeGreaterThan(0);
    for (const tense of ["past", "pres", "fut"] as const) expect(T[tense].w.length).toBeGreaterThan(0);
    expect(PRES_IDX.every((i) => ALL_IDX.includes(i))).toBe(true);
  });

  it("has three passages with slots and questions at every level", () => {
    for (const level of LEVELS) {
      expect(READ[level]).toHaveLength(3);
      for (const passage of READ[level]) {
        expect(passage.p).toMatch(/\[\[.+?\|.+?\]\]/);
        expect(passage.q.length).toBeGreaterThan(0);
        for (const [, slot] of passage.p.matchAll(/\[\[(.+?)\]\]/g)) expect(new Set(slot.split("|")).size).toBe(3);
      }
    }
  });

  it("has verbs of its own at every level, and conjugates the hard level's patterns", () => {
    for (const level of LEVELS) expect(VERBS.filter((v) => v.l === level).length).toBeGreaterThan(5);
    const play = VERBS.find((v) => v.inf === "לשחק")!;
    expect([play.f.past[0], play.f.pres[1], play.f.fut[3], play.f.imp[2]]).toEqual(["שיחקתי", "משחק", "ישחק", "שחקי"]);
    const light = VERBS.find((v) => v.inf === "להדליק")!;
    expect([light.f.past[3], light.f.pres[2], light.f.fut[0], light.f.imp[1]]).toEqual(["הדליק", "מדליקה", "אדליק", "הדלק"]);
    const shower = VERBS.find((v) => v.inf === "להתקלח")!;
    expect([shower.f.past[0], shower.f.fut[5], shower.f.imp[6]]).toEqual(["התקלחתי", "נתקלח", "התקלחו"]);
    const go = VERBS.find((v) => v.inf === "ללכת")!;
    expect([go.f.past[4], go.f.pres[8], go.f.fut[0], go.f.imp[1]]).toEqual(["הלכה", "הולכים", "אלך", "לך"]);
  });
});

describe("the persons questions", () => {
  it("builds full rounds whose answer is one of at least two different options", () => {
    for (const level of LEVELS)
      for (const id of QUIZZES)
        for (const round of rounds(id, level)) {
          expect(round).toHaveLength(ROUND);
          for (const q of round) {
            expect(q.opts).toContain(q.ans);
            expect(q.opts.length).toBeGreaterThanOrEqual(2);
            expect(new Set(q.opts).size).toBe(q.opts.length);
            expect(q.opts.every((o) => typeof o === "string" && o.length > 0 && !o.includes("undefined"))).toBe(true);
            expect(q.after).not.toContain("undefined");
          }
        }
  });

  it("mixes letter questions into 'who is the person?': 2, 4 and 3 by level", () => {
    for (const [level, letters] of [[0, 2], [1, 4], [2, 3]] as const)
      for (const round of rounds("who", level)) expect(round.filter((q) => q.topic === "eitan")).toHaveLength(letters);
  });

  it("asks about the imperative as a tense only at the hard level", () => {
    for (const round of rounds("tense", 0)) for (const q of round) expect(q.opts).toHaveLength(3);
    for (const round of rounds("tense", 2)) for (const q of round) expect(q.opts).toHaveLength(4);
  });

  it("tallies each question kind under its own topic", () => {
    const topics = (id: (typeof QUIZZES)[number]) => new Set(GENERATORS[id](2).map((q) => q.topic));
    expect([...topics("tense")]).toEqual(["tense"]);
    expect([...topics("fill")]).toEqual(["conj"]);
    expect([...topics("command")]).toEqual(["imp"]);
    expect([...topics("tf")]).toEqual(["agree"]);
  });

  it("mixes a bonus round of the size asked, without a repeat", () => {
    for (const level of LEVELS)
      for (const count of [9, 10])
        for (let n = 0; n < 20; n++) {
          const round = mixedQuestions(level, count);
          expect(round).toHaveLength(count);
          expect(new Set(round.map((q) => q.key)).size).toBe(count);
        }
  });

  it("counts eleven scored activities, three to open a level, and greys repeats", () => {
    expect(RULES.scoredIds).toEqual(["monster", "fishing", "race", "wheel", "escape", "who", "tense", "fill", "command", "tf", "read"]);
    expect(RULES.need).toBe(3);
    expect(RULES.stars).toEqual([6, 9]);
    expect(RULES.blockRepeats).toBe(true);
  });
});

describe("the persons games", () => {
  const valid = (q: { opts: string[]; ans: string; after: string }) => {
    expect(q.opts).toContain(q.ans);
    expect(new Set(q.opts).size).toBe(q.opts.length);
    expect(q.opts.join() + q.after).not.toContain("undefined");
  };

  it("gives the monster a mistake to fix and the race quick questions", () => {
    for (const level of LEVELS)
      for (let n = 0; n < 20; n++) {
        const fix = personsArcade.fix(level, 14);
        expect(fix).toHaveLength(14);
        for (const q of fix) {
          valid(q);
          expect(q.say).toContain("bad-w");
        }
        personsArcade.race(level, 14).forEach(valid);
      }
  });

  it("fills three fishing rounds of ten fish, five to catch", () => {
    for (const level of LEVELS)
      for (const round of personsArcade.fish(level)) {
        expect(round.list).toHaveLength(10);
        expect(round.list.filter((f) => f.ok)).toHaveLength(5);
      }
    for (const level of LEVELS) expect(personsArcade.fish(level)).toHaveLength(3);
  });

  it("stops the wheel on a pronoun and asks for its form", () => {
    for (const level of LEVELS)
      for (const spin of personsArcade.wheel(level)) {
        expect((personsArcade.wheelLabels as string[])[spin.g]).toBe(spin.chips[0][0]);
        valid(spin.q);
      }
  });

  it("has four locks in the escape room, each with questions", () => {
    expect(personsArcade.locks).toHaveLength(4);
    for (const level of LEVELS) for (const lock of personsArcade.locks) lock(level).forEach(valid);
  });
});
