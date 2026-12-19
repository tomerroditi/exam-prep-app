import { describe, expect, it, vi } from "vitest";

// The app's i18n reads the device's locale and sets the page's direction; a test has neither,
// so the holiday strings are served by an i18n of their own.
vi.mock("../../i18n", async () => {
  const i18next = (await import("i18next")).default;
  const { HOLIDAY_RESOURCES } = await import("../../content/holidays/strings");
  const i18n = i18next.createInstance();
  await i18n.init({ lng: "he", resources: { he: HOLIDAY_RESOURCES }, initAsync: false });
  return { default: i18n };
});
import shared from "../../content/holidays/strings.he.json";
import type { Attempt } from "../../data/types";
import { allLevelsPassed, buildProgress, isUnlocked } from "../../domain/progress";
import { HOLIDAY_GATES, holidayRules } from "../kit/holiday/unit";
import type { Block, HolidayContent } from "../kit/holiday/types";
import { UNITS } from "../registry";
import { HOLIDAY_UNITS } from "./catalogue";

type Strings = { unit: Record<string, string>; topics: Record<string, string>; acts: Record<string, { n: string; p: string }>; f4: { theEnd: string }; floors: Record<string, { title: string; heading: string }> };
const contents = Object.values(import.meta.glob<{ CONTENT: HolidayContent }>("../../content/holidays/*/index.ts", { eager: true })).map((m) => m.CONTENT);
const strings = import.meta.glob<Strings>("../../content/holidays/*/strings.he.json", { eager: true, import: "default" });
const stringsOf = (unitId: string) => strings[`../../content/holidays/${unitId.replace(/^he-|-grade4$/g, "")}/strings.he.json`];

const blocksOf = (c: HolidayContent): Block[] => {
  const flat = (bs: Block[]): Block[] => bs.flatMap((b) => ("c" in b && b.c === "group" ? [b, ...flat(b.blocks)] : [b]));
  return c.floors.flat().flatMap((s) => flat([...(s.blocks ?? []), ...(s.subtabs ?? []).flatMap((t) => t.blocks)]));
};

const attempt = (activityId: string, level: number, score: number): Attempt => ({ id: `${activityId}-${level}-${score}`, studentId: "s", unitId: "u", activityId, level, score, correct: 0, total: 0, topics: {}, createdAt: "2026-12-18T09:00:00Z" });

describe("the holiday units", () => {
  it("are the author's nineteen buildings after Hanukkah, each in the holidays subject with its content and strings", () => {
    expect(HOLIDAY_UNITS).toHaveLength(19);
    expect(contents).toHaveLength(19);
    for (const u of HOLIDAY_UNITS) {
      expect(UNITS).toContain(u);
      expect(u.subjectId).toBe("holidays");
      expect(contents.find((c) => c.unitId === u.id)).toBeTruthy();
      expect(stringsOf(u.id)?.unit.title).toBe(u.title());
    }
    expect(new Set(UNITS.map((u) => u.id)).size).toBe(UNITS.length);
  });

  it("credit the author on every unit", () => {
    expect(shared.unit.credit).toContain("אלמוג עזרא");
    for (const c of contents) expect(stringsOf(c.unitId).f4.theEnd).toContain("אלמוג עזרא");
  });

  for (const content of contents) {
    describe(content.unitId, () => {
      const s = stringsOf(content.unitId);
      const blocks = blocksOf(content);

      it("has four floors, each with its title, and its gate on its own floor", () => {
        expect(content.floors).toHaveLength(4);
        for (const f of [0, 1, 2, 3]) expect(s.floors[f].title).toBeTruthy();
        HOLIDAY_GATES.forEach((id, floor) => expect(content.activities.find((a) => a.id === id)?.floor).toBe(floor));
      });

      it("has two pass quizzes of ten questions, each with its right answer among its options and a topic", () => {
        for (const quiz of [content.pass1, content.pass3]) {
          expect(quiz).toHaveLength(10);
          for (const q of quiz) {
            expect(q.options[q.correct]).toBeTruthy();
            expect(s.topics[q.topic]).toBeTruthy();
          }
        }
        expect(content.writing.length).toBeGreaterThan(0);
      });

      it("keeps every practice answer among its options, and mixes every order game", () => {
        for (const b of blocks) {
          if (!("c" in b)) continue;
          if (b.c === "choice") for (const r of b.rows) expect(b.options).toContain(r.correct);
          if (b.c === "mc") {
            expect(b.labels).toHaveLength(b.questions.length);
            for (const q of b.questions) expect(q.options[q.correct]).toBeTruthy();
          }
          if (b.c === "multi") for (const k of b.item.correct) expect(b.item.options[k]).toBeTruthy();
          if (b.c === "order") {
            expect([...b.shown].sort((x, y) => x - y)).toEqual(b.items.map((_, i) => i));
            expect(b.shown).not.toEqual(b.items.map((_, i) => i));
          }
        }
      });

      it("saves every practice as a task of its floor, named and with a named topic", () => {
        const ids = blocks.flatMap((b) => ("id" in b ? [b.id] : []));
        for (const id of ids) expect(content.activities.find((a) => a.id === id)).toBeTruthy();
        for (const a of content.activities) {
          expect(s.acts[a.id].n).toBeTruthy();
          expect(s.acts[a.id].p).toBeTruthy();
          if (a.topic) expect(s.topics[a.topic]).toBeTruthy();
          if (!HOLIDAY_GATES.includes(a.id)) expect(ids).toContain(a.id);
        }
        expect(new Set(content.activities.map((a) => a.id)).size).toBe(content.activities.length);
      });

      // Hebrew day's comic waits for pictures of its own: her site showed Hanukkah's there.
      const noPictures = content.unitId === "he-hebrew-day-grade4";
      it(noPictures ? "shows its comic without pictures" : "has a picture for every comic panel it shows", () => {
        const html = [...blocks, ...content.texts].map((b) => ("html" in b ? b.html : "")).join("");
        for (const [, name] of html.matchAll(/src="@(\w+)"/g)) expect(Boolean(content.media[name])).toBe(!noPictures);
      });
    });
  }
});

describe("a holiday unit's floors", () => {
  it("open each floor only when the one below it is finished, at 85 for a pass quiz", () => {
    const opened = (attempts: Attempt[]) => [0, 1, 2, 3].map((floor) => isUnlocked(buildProgress(attempts, holidayRules), floor, holidayRules));
    expect(opened([])).toEqual([true, false, false, false]);
    expect(opened([attempt("f1-1", 0, 100)])).toEqual([true, false, false, false]);
    expect(opened([attempt("pass1", 0, 80)])).toEqual([true, false, false, false]);
    expect(opened([attempt("pass1", 0, 85)])).toEqual([true, true, false, false]);
    expect(opened([attempt("pass1", 0, 90), attempt("floor2", 1, 100)])).toEqual([true, true, true, false]);
    expect(opened([attempt("pass1", 0, 90), attempt("floor2", 1, 100), attempt("pass3", 2, 70)])).toEqual([true, true, true, false]);
    expect(opened([attempt("pass1", 0, 90), attempt("floor2", 1, 100), attempt("pass3", 2, 85)])).toEqual([true, true, true, true]);
  });

  it("are all finished when the writing is full on floor 4", () => {
    const three = [attempt("pass1", 0, 90), attempt("floor2", 1, 100), attempt("pass3", 2, 100)];
    expect(allLevelsPassed(buildProgress(three, holidayRules), holidayRules)).toBe(false);
    expect(allLevelsPassed(buildProgress([...three, attempt("ktiva", 3, 100)], holidayRules), holidayRules)).toBe(true);
  });
});
