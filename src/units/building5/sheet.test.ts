import { describe, expect, it } from "vitest";
import strings from "../../content/building5/strings.he.json";
import { TRAIL_SHEETS, TRAIL_TEXT } from "../../content/building5/trail";
import { answerOf, isChoice, scoreItem, worthOf, type SheetItem } from "./sheet";

const { full, adapted } = TRAIL_SHEETS;
const sum = (ns: number[]) => ns.reduce((a, b) => a + b, 0);
const key = (item: SheetItem) => item.parts.map((p) => (isChoice(p) ? String(p.correct) : p.sample));
const score = (item: SheetItem, ...values: string[]) => sum(scoreItem(item, values));

describe("the Israel Trail sheets", () => {
  it("are 12 and 8 questions worth 100 points each, as in the author's rubrics", () => {
    expect(full.items.map(worthOf)).toEqual([6, 6, 10, 9, 8, 6, 8, 9, 8, 6, 10, 14]);
    expect(adapted.items.map(worthOf)).toEqual([10, 10, 15, 12, 10, 16, 10, 17]);
    expect(sum(full.items.map(worthOf))).toBe(100);
    expect(sum(adapted.items.map(worthOf))).toBe(100);
  });

  it("give every point to the rubric's own answers", () => {
    for (const item of [...full.items, ...adapted.items]) expect(sum(scoreItem(item, key(item)))).toBe(worthOf(item));
  });

  it("hold the rubric's keys for the chosen answers", () => {
    expect(full.items[2].parts.map(answerOf)).toEqual(["4", "1", "5", "2", "3"]);
    expect(full.items[6].parts.map(answerOf)).toEqual(["נכון", "לא נכון", "נכון", "לא נכון"]);
    expect([0, 1, 5, 9].map((i) => answerOf(full.items[i].parts[0]))).toEqual(["בהר החרמון", "טיול בשביל ארוך בארצות הברית", "כי הם עוזרים לצועדים מתוך טוב לב", "למסור מידע על שביל ישראל"]);
  });

  it("have a name for every question's topic", () => {
    for (const item of [...full.items, ...adapted.items]) expect(strings.topics).toHaveProperty(item.topic);
  });

  it("number the text's lines as printed, so lines 19-21 and 26-29 are the ones asked about", () => {
    const lines = TRAIL_TEXT.parts.flatMap((p) => [...p.paragraphs, ...(p.after ?? [])].flat());
    expect(lines).toHaveLength(29);
    expect(lines[18]).toContain("איך יודעים לאן ללכת");
    expect(lines[20]).toContain("והכתום מסמל");
    expect(lines[25]).toContain("לפני שיוצאים");
  });
});

describe("scoring an open answer", () => {
  it("accepts a child's own wording", () => {
    expect(score(full.items[7], "לא, כי אפשר לטייל רק בחלק קטן ביום אחד")).toBe(9);
    expect(score(full.items[8], "כי ככה כשהם יגיעו למדבר לא יהיה להם חם")).toBe(8);
    expect(score(full.items[3], "הר החרמון", "הכחול", "את המדבר")).toBe(9);
  });

  it("gives part of the points for part of the answer", () => {
    expect(score(full.items[7], "נועם לא צודק")).toBe(3);
    expect(score(full.items[4], "דרומה", "לא יודעת")).toBe(4);
  });

  it("gives nothing where the rubric gives nothing", () => {
    expect(score(full.items[8], "כי זה כדאי להם")).toBe(0);
    expect(score(full.items[4], "צפונה", "")).toBe(0);
    // Hosting, a shower, a meal and a lift are in the text already.
    expect(score(full.items[10], "לתת להם ארוחה", "", "", "")).toBe(0);
  });

  it("counts the same way to help only once", () => {
    expect(score(full.items[10], "לתת מפה", "כדי שלא ילכו לאיבוד", "לתת מפה", "כדי שלא ילכו לאיבוד")).toBe(5);
  });

  it("accepts single words on the adapted sheet, and asks for a sentence on the full one", () => {
    expect(score(adapted.items[7], "טיול", "הכרמל", "אילת")).toBe(17);
    expect(score(full.items[11], "טיול", "הכרמל", "אילת")).toBe(10);
  });
});
