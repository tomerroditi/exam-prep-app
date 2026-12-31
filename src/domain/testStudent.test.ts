import { describe, expect, it } from "vitest";
import { compareStudents, isTestStudent } from "./testStudent";

describe("test students", () => {
  it("are known by a whole word in the name", () => {
    for (const name of ["דנה בדיקה", "בדיקה", "דנה (בדיקה)", "Dana TEST"]) expect(isTestStudent(name)).toBe(true);
    for (const name of ["דנה", "בדיקהלי", "Testa Levi", ""]) expect(isTestStudent(name)).toBe(false);
  });

  it("come first in a class list, and the rest go by name", () => {
    const names = ["תמר", "דנה בדיקה", "אביב"].map((displayName) => ({ displayName }));
    expect(names.sort(compareStudents).map((s) => s.displayName)).toEqual(["דנה בדיקה", "אביב", "תמר"]);
  });
});
