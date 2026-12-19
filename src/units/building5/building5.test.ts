import { describe, expect, it } from "vitest";
import strings from "../../content/building5/strings.he.json";
import {
  GROUP_CHECKLIST,
  JOURNAL_FIELDS,
  LYRICS,
  NOUN_WORDS,
  PASS_LASHON,
  PASS_SHIR,
  RHYME_VIDEOS,
  SLIDES,
  SONG_VIDEO,
  TIMELINE,
  TIMELINE_SHOWN,
  WS_CONCRETE,
  WS_CONCRETE_OPTIONS,
  WS_CONTEXT,
  WS_GENDER,
  WS_GENDER_OPTIONS,
  WS_PASSAGE,
  WS_PASSAGE_MIN,
  WS_PLURAL,
  YES_NO,
  samePlural,
  youtubeId,
} from "../../content/building5";
import type { Attempt } from "../../data/types";
import { allLevelsPassed, buildProgress, isUnlocked, recommend } from "../../domain/progress";
import { ACTIVITIES, FLOOR_GATES, LEVEL_COUNT } from "./config";
import { RULES } from "./rules";

const attempt = (activityId: string, level: number, score: number): Attempt => ({
  id: `${activityId}-${level}-${score}`,
  studentId: "s",
  unitId: "he-building5-grade4",
  activityId,
  level,
  score,
  correct: 0,
  total: 0,
  topics: {},
  createdAt: "2026-12-17T09:00:00Z",
});

describe("the building 5 content", () => {
  it("has two pass quizzes of ten questions, each with its right answer among its options and a topic", () => {
    for (const quiz of [PASS_LASHON, PASS_SHIR]) {
      expect(quiz).toHaveLength(10);
      for (const q of quiz) {
        expect(q.correct).toBeGreaterThanOrEqual(0);
        expect(q.correct).toBeLessThan(q.options.length);
        expect(q.topic).toBeTruthy();
      }
    }
  });

  it("answers every worksheet row with one of the row's options", () => {
    for (const r of WS_GENDER) expect(WS_GENDER_OPTIONS).toContain(r.correct);
    for (const r of WS_CONCRETE) expect(WS_CONCRETE_OPTIONS).toContain(r.correct);
    for (const r of WS_CONTEXT) {
      expect(YES_NO).toContain(r.correct);
      expect(r.sentence).toContain(r.marked);
    }
    expect(WS_PLURAL).toHaveLength(10);
  });

  it("has enough nouns in the passage to mark the minimum, and the same 15 words on the tap exercise and the worksheet", () => {
    expect(WS_PASSAGE.filter((w) => w.noun).length).toBeGreaterThanOrEqual(WS_PASSAGE_MIN);
    expect(NOUN_WORDS.map((w) => w.word)).toEqual(WS_GENDER.map((w) => w.word));
    // A word is a noun on the tap exercise exactly when the worksheet gives it a gender.
    for (const [i, w] of NOUN_WORDS.entries()) expect(w.noun).toBe(WS_GENDER[i].correct !== "לא שם עצם");
  });

  it("has the song, the journal's eight parts and the group checklist", () => {
    expect(LYRICS.filter((s) => s.kind === "verse")).toHaveLength(3);
    expect(JOURNAL_FIELDS).toHaveLength(8);
    expect(GROUP_CHECKLIST).toHaveLength(6);
  });

  it("reads the YouTube id from both kinds of link", () => {
    expect(youtubeId("https://youtu.be/n2e21o3lEWc")).toBe("n2e21o3lEWc");
    expect(youtubeId("https://www.youtube.com/watch?v=Z8dhgPpQM6s")).toBe("Z8dhgPpQM6s");
    for (const v of [SONG_VIDEO, ...RHYME_VIDEOS]) expect(v.youtubeId).toMatch(/^[\w-]{11}$/);
  });

  it("accepts a typed plural with spaces or vowel marks, and nothing else", () => {
    expect(samePlural(" אבנים ", "אבנים")).toBe(true);
    expect(samePlural("אֲבָנִים", "אבנים")).toBe(true);
    expect(samePlural("אבנות", "אבנים")).toBe(false);
  });

  it("has the author's twelve slides, and Lior Shaham's five events in order of year, each shown once", () => {
    expect(SLIDES).toHaveLength(12);
    expect(SLIDES[0]).toContain("© כל הזכויות שמורות לאלמוג עזרא");
    const years = TIMELINE.map((e) => e.year);
    expect(years).toEqual([...years].sort((a, b) => a - b));
    expect([...TIMELINE_SHOWN].sort()).toEqual(TIMELINE.map((_, i) => i));
    expect(strings.timeline.credit).toContain("ליאור שחם");
  });

  it("does not let the timeline open a floor", () => {
    const timeline = ACTIVITIES.find((a) => a.id === "timeline");
    expect(timeline?.floor).toBe(1);
    expect(FLOOR_GATES).not.toContain("timeline");
    const progress = buildProgress([attempt("pass1", 0, 100), attempt("timeline", 1, 100)], RULES);
    expect(isUnlocked(progress, 2, RULES)).toBe(false);
  });

  it("names every task in the strings", () => {
    for (const a of ACTIVITIES) {
      expect(strings.acts[a.id].n).toBeTruthy();
      expect(strings.acts[a.id].p).toBeTruthy();
    }
    for (const topic of [...PASS_LASHON, ...PASS_SHIR].map((q) => q.topic)) expect(strings.topics[topic]).toBeTruthy();
  });
});

describe("the building 5 floors", () => {
  it("has one gate per floor, on its own floor", () => {
    expect(FLOOR_GATES).toHaveLength(LEVEL_COUNT);
    FLOOR_GATES.forEach((id, floor) => expect(ACTIVITIES.find((a) => a.id === id)?.floor).toBe(floor));
  });

  it("opens each floor only when the one below it is finished, at 85 for a pass quiz", () => {
    const opened = (attempts: Attempt[]) => Array.from({ length: LEVEL_COUNT }, (_, floor) => isUnlocked(buildProgress(attempts, RULES), floor, RULES));
    expect(opened([])).toEqual([true, false, false, false]);
    // Practice does not open anything, however well it went.
    expect(opened([attempt("tap", 0, 100), attempt("gender", 0, 100)])).toEqual([true, false, false, false]);
    expect(opened([attempt("pass1", 0, 80)])).toEqual([true, false, false, false]);
    expect(opened([attempt("pass1", 0, 90)])).toEqual([true, true, false, false]);
    expect(opened([attempt("pass1", 0, 90), attempt("floor2", 1, 100)])).toEqual([true, true, true, false]);
    expect(opened([attempt("pass1", 0, 90), attempt("floor2", 1, 100), attempt("pass3", 2, 85)])).toEqual([true, true, true, true]);
  });

  it("recommends the gate of the floor the child is on, and nothing once the building is done", () => {
    const three = [attempt("pass1", 0, 90), attempt("floor2", 1, 100), attempt("pass3", 2, 100)];
    expect(recommend(buildProgress([attempt("pass1", 0, 60)], RULES), RULES)).toMatchObject({ kind: "continue", level: 0, activities: ["pass1"] });
    expect(recommend(buildProgress([...three, attempt("journal", 3, 50)], RULES), RULES)).toMatchObject({ kind: "continue", level: 3, activities: ["journal"] });
    expect(recommend(buildProgress([...three, attempt("journal", 3, 100)], RULES), RULES).kind).toBe("done");
  });

  it("is finished when the journal is full on floor 4", () => {
    const all = [attempt("pass1", 0, 90), attempt("floor2", 1, 100), attempt("pass3", 2, 100)];
    expect(allLevelsPassed(buildProgress(all, RULES), RULES)).toBe(false);
    expect(allLevelsPassed(buildProgress([...all, attempt("journal", 3, 100)], RULES), RULES)).toBe(true);
  });
});
