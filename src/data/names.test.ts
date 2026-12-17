import { describe, expect, it } from "vitest";
import { cleanStudentName } from "./names";

describe("cleaning a student's name as the teacher typed or pasted it", () => {
  it.each([
    ["1. Dana Levi", "Dana Levi"],
    ["12) Noa Cohen", "Noa Cohen"],
    ["3 - Omer Katz", "Omer Katz"],
    ["- Omer Katz", "Omer Katz"],
    ["• יעל שמש", "יעל שמש"],
    ["  *  Dana   Levi .", "Dana Levi"],
    ["Dana Levi 4", "Dana Levi"],
    ["Dana Levi\t12", "Dana Levi"],
    ["Dana Levi...", "Dana Levi"],
    ["4.‏יעל שמש,", "יעל שמש"],
  ])("%j becomes %j", (raw, clean) => {
    expect(cleanStudentName(raw)).toBe(clean);
  });

  it("keeps what is inside the name", () => {
    expect(cleanStudentName("Mary-Jane O'Neil")).toBe("Mary-Jane O'Neil");
    expect(cleanStudentName("ג'ני בן-דוד")).toBe("ג'ני בן-דוד");
    expect(cleanStudentName("Noa C. 2nd")).toBe("Noa C. 2nd");
  });

  it("leaves nothing when there is no name", () => {
    expect(cleanStudentName(" 7. ")).toBe("");
    expect(cleanStudentName("---")).toBe("");
  });
});
