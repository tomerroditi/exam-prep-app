import { describe, expect, it } from "vitest";
import * as b4 from "../../../content/building4";
import * as b5 from "../../../content/building5";
import { checkAnswer, missingSubjects, wordCount } from "./answerCheck";
import { partProblem } from "./FieldsForm";
import type { RevealItem } from "./types";

const all: RevealItem[] = [
  ...b4.WS_C, b4.EXTEND_A, b4.EXTEND_C, b4.PERSONIFICATION_REVEAL, ...b4.Q1_REVEALS, ...b4.Q2_REVEALS, ...b4.SONG_REVEALS, ...b4.SONG_REVEALS_EASY,
  ...b5.REFERENT_REVEALS, ...b5.SONG_REVEALS, b5.RHYME_REVEAL,
];

describe("checking an answer in the child's own words", () => {
  it.each(all.map((i) => [i.q, i] as const))("accepts the author's own answer: %s", (_q, i) => {
    expect(["right", "open"]).toContain(checkAnswer(i.a, i.check!));
  });

  it("turns down nonsense in every question", () => {
    for (const i of all) expect(["wrong", "short"], i.q).toContain(checkAnswer("בננה", i.check!));
  });

  it("does not mind wording, prefixes, vowel marks or how a root is written", () => {
    const [, root, family, seasons] = b4.SONG_REVEALS.map((r) => r.check!);
    for (const a of ["א.נ.ש", "א נ ש", "אנש", "השורש הוא א-נ-ש"]) expect(checkAnswer(a, root), a).toBe("right");
    expect(checkAnswer("אביב סתיו וחורף", seasons)).toBe("right");
    expect(checkAnswer("רק סתיו", seasons)).toBe("partial");
    expect(checkAnswer("אנושי, אנוש, עונש", family)).toBe("partial");
    expect(checkAnswer("אנשי הפלמ״ח", b4.WS_C[2].check!)).toBe("right");
  });

  it("counts different real words", () => {
    expect(wordCount("אאא אאא בבב")).toBe(0);
    expect(wordCount("ציפור ציפור ציפור")).toBe(1);
  });
});

describe("a part of the story", () => {
  const part = (key: string) => b4.STORY_FIELDS.find((f) => f.key === key)!;
  it("needs a bird from the list and enough words", () => {
    expect(partProblem(part("bird"), "פיל")).toBe("pick");
    expect(partProblem(part("bird"), "חסידה לבנה")).toBeNull();
    expect(partProblem(part("opening"), "היא עפה")).toBe("short");
    expect(partProblem(part("opening"), "בסתיו יצאה החסידה מאירופה אל ישראל החמה")).toBeNull();
  });
  it("says what the text does not tell about yet", () => {
    const asks = (key: string, text: string) => missingSubjects(text, part(key).about!).map((s) => s.ask);
    expect(asks("opening", "בסתיו יצאה החסידה הלבנה מאירופה אל ישראל")).toEqual([]);
    expect(asks("opening", "אתמול שיחקתי כדורגל עם חברים שלי בפארק")).toHaveLength(3);
    expect(asks("body", "הייתה סערה חזקה מעל הים והיא פחדה אבל המשיכה לעוף")).toEqual([]);
    expect(asks("body", "הייתה סערה חזקה מעל הים")).toEqual(["איך הציפור התמודדה?"]);
    expect(asks("ending", "היא הגיעה לישראל, שמחה מאוד ובנתה קן חדש")).toEqual([]);
  });
  it("has a sheet for each bird", () => {
    expect(b4.BIRDS).toHaveLength(12);
    for (const b of b4.BIRDS) expect(b.sheet).toBeTruthy();
  });
});
