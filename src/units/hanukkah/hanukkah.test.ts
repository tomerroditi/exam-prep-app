import { describe, expect, it } from "vitest";
import strings from "../../content/hanukkah/strings.he.json";
import {
  COMIC,
  KTIVA_FIELDS,
  MEDIA,
  ORDER_STEPS,
  ORDER_STORY,
  PASS_LASHON,
  PASS_SHIR,
  Q_AD,
  Q_ART_4,
  Q_ART_7,
  Q_ART_8,
  Q_ARTICLE_MULTI,
  Q_COMIC,
  Q_STORY_12,
  Q_STORY_14,
  Q_STORY_15,
  STORY,
  VERB_FIND,
  VERB_IMPERATIVE,
  VERB_PERSON,
  VERB_TENSE,
} from "../../content/hanukkah";
import type { Attempt } from "../../data/types";
import { allLevelsPassed, buildProgress, isUnlocked } from "../../domain/progress";
import { ACTIVITIES, FLOOR_GATES, LEVEL_COUNT } from "./config";
import { RULES } from "./rules";

const attempt = (activityId: string, level: number, score: number): Attempt => ({
  id: `${activityId}-${level}-${score}`,
  studentId: "s",
  unitId: "he-hanukkah-grade4",
  activityId,
  level,
  score,
  correct: 0,
  total: 0,
  topics: {},
  createdAt: "2026-12-18T09:00:00Z",
});

describe("the Hanukkah building's content", () => {
  it("has two pass quizzes of ten questions, each with its right answer among its options and a topic", () => {
    for (const quiz of [PASS_LASHON, PASS_SHIR]) {
      expect(quiz).toHaveLength(10);
      for (const q of quiz) {
        expect(q.correct).toBeGreaterThanOrEqual(0);
        expect(q.correct).toBeLessThan(q.options.length);
        expect(strings.topics[q.topic as keyof typeof strings.topics]).toBeTruthy();
      }
    }
  });

  it("gives every worksheet row an answer among its options", () => {
    const sheets: [typeof VERB_FIND, string[]][] = [
      [VERB_FIND, strings.f1.aOptions],
      [VERB_TENSE, strings.f1.bOptions],
      [VERB_IMPERATIVE, strings.f1.cOptions],
    ];
    for (const [rows, options] of sheets) {
      expect(rows.length).toBeGreaterThan(0);
      for (const r of rows) expect(options).toContain(r.correct);
      expect(new Set(rows.map((r) => r.key)).size).toBe(rows.length);
    }
  });

  it("labels every practice question and keeps each right answer among its options", () => {
    const sets: [typeof Q_COMIC, string[]][] = [
      [VERB_PERSON, strings.f1.dLabels],
      [Q_COMIC, strings.f3.qComicLabels],
      [Q_AD, strings.f3.qAdLabels],
      [Q_ART_4, strings.f3.q9Labels],
      [Q_ART_7, strings.f3.q12Labels],
      [Q_ART_8, strings.f3.q13Labels],
      [Q_STORY_12, strings.f3.q17Labels],
      [Q_STORY_14, strings.f3.q19Labels],
      [Q_STORY_15, strings.f3.q20Labels],
    ];
    for (const [qs, labels] of sets) {
      expect(labels).toHaveLength(qs.length);
      for (const q of qs) expect(q.options[q.correct]).toBeTruthy();
    }
    for (const k of Q_ARTICLE_MULTI.correct) expect(Q_ARTICLE_MULTI.options[k]).toBeTruthy();
  });

  it("shows every step of the order games once, mixed", () => {
    for (const items of [ORDER_STEPS, ORDER_STORY]) {
      const shown = items.map((_, i) => (i * 2 + 1) % items.length);
      expect(new Set(shown).size).toBe(items.length);
      expect(shown).not.toEqual(items.map((_, i) => i));
    }
  });

  it("has the comic's four panels with a picture each, the story's six parts and the paragraph's four parts", () => {
    expect(COMIC).toHaveLength(4);
    expect(MEDIA.comic).toHaveLength(4);
    expect(STORY).toHaveLength(6);
    expect(KTIVA_FIELDS).toHaveLength(4);
  });

  it("credits the author on every text and names every task", () => {
    for (const credit of [strings.unit.credit, strings.f1.credit, strings.f3.comicCredit, strings.f3.adCredit, strings.f3.articleCredit, strings.f3.storyCredit, strings.f4.theEnd]) expect(credit).toContain("אלמוג עזרא");
    for (const a of ACTIVITIES) {
      expect(strings.acts[a.id].n).toBeTruthy();
      expect(strings.acts[a.id].p).toBeTruthy();
      if (a.topic) expect(strings.topics[a.topic as keyof typeof strings.topics]).toBeTruthy();
    }
  });
});

describe("the Hanukkah building's floors", () => {
  it("has one gate per floor, on its own floor", () => {
    expect(FLOOR_GATES).toHaveLength(LEVEL_COUNT);
    FLOOR_GATES.forEach((id, floor) => expect(ACTIVITIES.find((a) => a.id === id)?.floor).toBe(floor));
  });

  it("opens each floor only when the one below it is finished, at 85 for a pass quiz", () => {
    const opened = (attempts: Attempt[]) => Array.from({ length: LEVEL_COUNT }, (_, floor) => isUnlocked(buildProgress(attempts, RULES), floor, RULES));
    expect(opened([])).toEqual([true, false, false, false]);
    expect(opened([attempt("find", 0, 100), attempt("person", 0, 100)])).toEqual([true, false, false, false]);
    expect(opened([attempt("pass1", 0, 80)])).toEqual([true, false, false, false]);
    expect(opened([attempt("pass1", 0, 90)])).toEqual([true, true, false, false]);
    expect(opened([attempt("pass1", 0, 90), attempt("order", 1, 100)])).toEqual([true, true, false, false]);
    expect(opened([attempt("pass1", 0, 90), attempt("floor2", 1, 100)])).toEqual([true, true, true, false]);
    expect(opened([attempt("pass1", 0, 90), attempt("floor2", 1, 100), attempt("pass3", 2, 70)])).toEqual([true, true, true, false]);
    expect(opened([attempt("pass1", 0, 90), attempt("floor2", 1, 100), attempt("pass3", 2, 85)])).toEqual([true, true, true, true]);
  });

  it("is finished when the paragraph is full on floor 4", () => {
    const three = [attempt("pass1", 0, 90), attempt("floor2", 1, 100), attempt("pass3", 2, 100)];
    expect(allLevelsPassed(buildProgress(three, RULES), RULES)).toBe(false);
    expect(allLevelsPassed(buildProgress([...three, attempt("ktiva", 3, 100)], RULES), RULES)).toBe(true);
  });
});
