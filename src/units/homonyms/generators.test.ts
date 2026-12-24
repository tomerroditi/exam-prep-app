import { describe, expect, it } from "vitest";
import { GAME, GEN, READ, doorsRound, helpHtml, lessonHtml, mailRound, memoryPairs, memoryScore } from "../../content/homonyms";
import { ACTIVITIES, LEVEL_COUNT } from "./config";
import { GENERATORS, homonymsArcade, mixedQuestions } from "./generators";
import { RULES } from "./rules";

const LEVELS = Array.from({ length: LEVEL_COUNT }, (_, i) => i);
const QUIZZES = ["mean", "twin", "twinP", "write", "kind", "nm", "gw"] as const;
const valid = (q: { opts: string[]; ans: string; after: string }) => {
  expect(q.opts).toContain(q.ans);
  expect(q.opts.length).toBeGreaterThanOrEqual(2);
  expect(new Set(q.opts).size).toBe(q.opts.length);
  expect(q.opts.join() + q.after).not.toContain("undefined");
};

describe("the homonyms content", () => {
  it("has four passages with slots and two questions at every level", () => {
    for (const level of LEVELS) {
      expect(READ[level]).toHaveLength(4);
      for (const passage of READ[level]) {
        expect(passage.p).toMatch(/\[\[.+?\|.+?\]\]/);
        expect(passage.q).toHaveLength(2);
      }
    }
  });

  it("builds her doors, mailboxes and memory rounds", () => {
    for (const level of LEVELS)
      for (let n = 0; n < 10; n++) {
        const doors = doorsRound(level);
        expect(doors).toHaveLength(8);
        for (const d of doors) {
          expect(d.opts).toHaveLength(2);
          expect(d.opts.filter((o) => o.ok)).toHaveLength(1);
          expect(d.top + d.after).not.toContain("undefined");
        }
        // The two readings of one word never meet in a round.
        expect(new Set(doors.map((d) => d.top)).size).toBe(8);
        const mail = mailRound(level);
        expect(mail).toHaveLength(10);
        for (const m of mail) expect(m.opts.filter((o) => o.ok)).toHaveLength(1);
        const pairs = memoryPairs(level);
        expect(pairs).toHaveLength(6);
        expect(new Set(pairs.flat()).size).toBe(12);
      }
    expect(memoryScore(9)).toBe(100);
    expect(memoryScore(40)).toBe(40);
  });

  it("has both lessons and an explanation for every topic", () => {
    expect(lessonHtml("learnG")).toContain('id="lr5"');
    expect(lessonHtml("learnP")).toContain('id="lr6"');
    for (const html of [lessonHtml("learnG"), lessonHtml("learnP")]) {
      expect(html).not.toContain("undefined");
      expect(html).not.toContain('class="kinds"');
    }
    for (const topic of ["hg", "hp", "kind"] as const) expect(helpHtml(topic).length).toBeGreaterThan(100);
  });
});

describe("the homonyms questions", () => {
  it("asks valid questions in every quiz at every level", () => {
    for (const level of LEVELS)
      for (const id of QUIZZES)
        for (let n = 0; n < 10; n++) {
          const qs = GENERATORS[id](level);
          expect(qs.length).toBeGreaterThanOrEqual(8);
          qs.forEach(valid);
          expect(qs.every((q) => ["hg", "hp", "kind"].includes(q.topic))).toBe(true);
        }
  });

  it("feeds the five shared games, both wheels included", () => {
    for (const kind of ["wheel", "wheelP"] as const) {
      const arcade = homonymsArcade(kind);
      for (const level of LEVELS) {
        expect(arcade.fix(level, 14)).toHaveLength(14);
        arcade.fix(level, 14).forEach((q) => {
          valid(q);
          expect(q.say).toContain("bad-w");
        });
        arcade.race(level, 14).forEach(valid);
        const rounds = arcade.fish(level);
        expect(rounds).toHaveLength(3);
        // Her easy level has twelve homographs, so its third round has two to catch (as in her app).
        for (const r of rounds) expect(r.list.filter((f) => f.ok).length).toBeGreaterThanOrEqual(2);
        const labels = (arcade.wheelLabels as (L: number) => string[])(level);
        const plan = arcade.wheel(level);
        expect(labels).toHaveLength(8);
        expect(plan).toHaveLength(8);
        for (const spin of plan) {
          expect(labels[spin.g]).toBe(spin.chips[0][0]);
          valid(spin.q);
          expect(spin.q.topic).toBe(kind === "wheel" ? "hg" : "hp");
        }
        for (const lock of arcade.locks) lock(level).forEach(valid);
      }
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
    expect(RULES.scoredIds).toHaveLength(15);
    expect(ACTIVITIES.filter((a) => a.lesson).map((a) => a.id)).toEqual(["learnG", "learnP"]);
  });
});
