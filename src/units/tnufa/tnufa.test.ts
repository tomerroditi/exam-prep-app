import { describe, expect, it, vi } from "vitest";

// The app's i18n reads the device's locale and sets the page's direction; a test has neither,
// so the bank's strings are served by an i18n of their own.
vi.mock("../../i18n", async () => {
  const i18next = (await import("i18next")).default;
  const tnufa = (await import("../../content/tnufa/strings.he.json")).default;
  const i18n = i18next.createInstance();
  await i18n.init({ lng: "he", resources: { he: { tnufa } }, initAsync: false });
  return { default: i18n };
});
import strings from "../../content/tnufa/strings.he.json";
import { EXAMS, LASHON_AREAS, PICTURE_NAMES, SIM, STRATEGIES, lashonOf, WEEKS } from "../../content/tnufa";
import type { Attempt } from "../../data/types";
import { allLevelsPassed, buildProgress } from "../../domain/progress";
import { UNITS } from "../registry";
import { ACTIVITIES, EXAM_IDS, RULES, examId } from "./config";
import { fillGood, mixedOrder, norm, orderGood, pointFound, rubricScore, scoreMulti, scoreOpen, tableGood, totals } from "./scoring";
import type { Exam, Item } from "./types";
import { tnufaUnit } from "./unit";

const itemsOf = (e: Exam): Item[] => e.sections.flatMap((s) => s.items);
const attempt = (activityId: string, score: number): Attempt => ({ id: `${activityId}-${score}`, studentId: "s", unitId: "u", activityId, level: 0, score, correct: 0, total: 0, topics: {}, createdAt: "2026-12-18T09:00:00Z" });

describe("the Tnufa exam bank", () => {
  it("is one unit in its own subject, with the author's credit", () => {
    expect(UNITS).toContain(tnufaUnit);
    expect(tnufaUnit.subjectId).toBe("tnufa");
    expect(tnufaUnit.title()).toBe(strings.unit.title);
    expect(strings.unit.credit).toContain("אלמוג עזרא");
  });

  it("has twelve exams and a simulation of 100 points each, every question valid", () => {
    expect(EXAMS).toHaveLength(12);
    for (const e of [...EXAMS, SIM]) {
      const items = itemsOf(e);
      expect(items.reduce((s, i) => s + i.worth, 0)).toBe(100);
      expect(new Set(items.map((i) => i.n)).size).toBe(items.length);
      for (const i of items) {
        if (i.kind === "mc") expect(i.correct).toBeLessThan(i.options.length);
        if (i.kind === "multi") for (const c of i.correct) expect(c).toBeLessThan(i.options.length);
        if (i.kind === "fill") expect(i.before.length).toBe(i.answers.length + 1);
        if (i.kind === "table") for (const a of i.answers) expect(i.list).toContain(a);
        if (i.kind === "order") expect([...i.order].sort((a, b) => a - b)).toEqual(i.items.map((_, k) => k + 1));
        if (i.kind === "open") expect(i.points.length).toBeGreaterThan(0);
        if (e.n > 0) expect(STRATEGIES.map((s) => s.key)).toContain(e.strategy[i.n]);
      }
    }
  });

  it("shows every comic picture and every language section answer is an option", () => {
    for (const e of EXAMS) for (const p of e.comic?.panels ?? []) expect(p.img).toBeTruthy();
    expect(PICTURE_NAMES.length).toBe(EXAMS.filter((e) => e.comic).length * 4);
    for (const e of EXAMS) {
      const items = lashonOf(e.n);
      expect(items.length).toBeGreaterThan(0);
      for (const i of items) {
        expect(i.correct).toBeLessThan(i.options.length);
        expect(LASHON_AREAS.map((a) => a.key)).toContain(i.area);
      }
    }
    expect(WEEKS).toHaveLength(4);
  });

  it("carries the author's two approved fixes", () => {
    const q3 = itemsOf(EXAMS[0]).find((i) => i.n === "3");
    expect(q3?.q).toContain("בשתיים־שלוש");
    const q17 = itemsOf(EXAMS[9]).find((i) => i.n === "17");
    expect(q17?.kind === "order" && q17.order).toEqual([4, 1, 2, 5, 3]);
  });

  it("names every activity and every topic it tallies", () => {
    const acts = strings.acts as Record<string, { n: string }>;
    for (const a of ACTIVITIES) expect(acts[a.id]?.n).toBeTruthy();
    const topics = strings.topics as Record<string, string>;
    for (const s of STRATEGIES) expect(topics[s.key]).toBeTruthy();
    for (const a of LASHON_AREAS) expect(topics[`area${a.key}`]).toBeTruthy();
  });

  it("is finished when every exam is passed at 85, whatever the language sections score", () => {
    const some = buildProgress(EXAM_IDS.slice(0, 11).map((id) => attempt(id, 90)), RULES);
    expect(allLevelsPassed(some, RULES)).toBe(false);
    const low = buildProgress([...EXAM_IDS.slice(0, 11).map((id) => attempt(id, 90)), attempt(examId(12), 84)], RULES);
    expect(allLevelsPassed(low, RULES)).toBe(false);
    const all = buildProgress([...EXAM_IDS.map((id) => attempt(id, 85)), attempt("lashon-1", 10)], RULES);
    expect(allLevelsPassed(all, RULES)).toBe(true);
  });
});

describe("scoring", () => {
  it("compares typed answers without vowel points or punctuation, also after a prefix letter", () => {
    expect(norm("שָׁלוֹם, עוֹלָם!")).toBe("שלום עולם");
    expect(pointFound("הוא הלך לבית הספר", { label: "", any: ["בית"] })).toBe(true);
    expect(pointFound("ראיתי כלב", { label: "", any: ["חתול"] })).toBe(false);
    expect(pointFound("", { label: "", any: ["חתול"] })).toBe(false);
  });

  it("scores by the author's rubric", () => {
    expect(rubricScore([6, 4, 2, 0], 1)).toBe(6);
    expect(rubricScore([6, 4, 2, 0], 0.7)).toBe(4);
    expect(rubricScore([6, 4, 2, 0], 0.3)).toBe(2);
    expect(rubricScore([6, 4, 2], 0)).toBe(0);
    const open = { kind: "open" as const, n: "1", worth: 6, q: "", rubric: [6, 3, 1, 0], points: [{ label: "", any: ["ים"] }, { label: "", any: ["חול"] }], model: "" };
    expect(scoreOpen(open, "הלכנו לים ושיחקנו בחול").earned).toBe(6);
    expect(scoreOpen(open, "הלכנו לים").earned).toBe(1);
  });

  it("checks gaps, tables, orders and multi-choice answers", () => {
    const fill = { kind: "fill" as const, n: "1", worth: 4, q: "", rubric: [], before: ["", ""], answers: [["חתול"], ["כלב", "כלבלב"]] };
    expect(fillGood(fill, ["חתול", "כלבלב"])).toBe(2);
    expect(fillGood(fill, ["", "סוס"])).toBe(0);
    const table = { kind: "table" as const, n: "1", worth: 4, q: "", rubric: [], rows: ["a", "b"], list: ["x", "y", "z"], answers: ["x", "y"] };
    expect(tableGood(table, ["x", "z"])).toBe(1);
    const order = { kind: "order" as const, n: "1", worth: 4, q: "", rubric: [], items: ["a", "b", "c"], order: [2, 1, 3] };
    expect(orderGood(order, [2, 1, 3])).toBe(3);
    expect(scoreMulti([0, 2], [2, 0], 4, false)).toBe(4);
    expect(scoreMulti([0, 2], [0], 4, false)).toBeUndefined();
    expect(scoreMulti([0, 2], [0], 4, true)).toBe(2);
    expect(scoreMulti([0, 2], [1], 4, true)).toBe(0);
  });

  it("adds up marked and written points", () => {
    const items = itemsOf(EXAMS[0]);
    const pts = Object.fromEntries(items.map((i) => [i.n, i.worth]));
    expect(totals(items, pts)).toMatchObject({ total: 100, answered: items.length });
  });

  it("mixes options in a fixed order that is a permutation", () => {
    for (const n of [2, 3, 4, 5]) {
      const o = mixedOrder(n, "1-3");
      expect([...o].sort()).toEqual(Array.from({ length: n }, (_, i) => i));
      expect(mixedOrder(n, "1-3")).toEqual(o);
    }
    const firsts = EXAMS.flatMap(itemsOf).filter((i) => i.kind === "mc").map((i) => mixedOrder(i.options.length, `${i.n}`)[0]);
    expect(firsts.some((f) => f !== 0)).toBe(true);
  });
});
