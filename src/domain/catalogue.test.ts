import { describe, expect, it } from "vitest";
import { groupBySubject, orderForGrade, releasedOnly, unitIdsForGrade } from "./catalogue";

const subjects = [{ id: "hebrew" }, { id: "math" }];
const units = [
  { id: "nouns-4", subjectId: "hebrew", grade: 4 },
  { id: "connectives-4", subjectId: "hebrew", grade: 4 },
  { id: "verbs-5", subjectId: "hebrew", grade: 5 },
  { id: "fractions-4", subjectId: "math", grade: 4 },
];

describe("unitIdsForGrade", () => {
  it("gives a new class every unit written for its grade", () => {
    expect(unitIdsForGrade(units, 4)).toEqual(["nouns-4", "connectives-4", "fractions-4"]);
  });

  it("gives a grade with no units nothing", () => {
    expect(unitIdsForGrade(units, 2)).toEqual([]);
  });
});

describe("groupBySubject", () => {
  it("shows a student only the units that are on, under their subject", () => {
    expect(groupBySubject(subjects, units, ["connectives-4", "fractions-4"])).toEqual([
      { subject: { id: "hebrew" }, units: [units[1]] },
      { subject: { id: "math" }, units: [units[3]] },
    ]);
  });

  it("leaves out a subject with no unit on", () => {
    expect(groupBySubject(subjects, units, ["nouns-4"]).map((g) => g.subject.id)).toEqual(["hebrew"]);
  });

  it("keeps catalogue order whatever order the units were switched on in", () => {
    expect(groupBySubject(subjects, units, ["verbs-5", "nouns-4"])[0].units.map((u) => u.id)).toEqual(["nouns-4", "verbs-5"]);
  });

  it("ignores a unit that is on but no longer in the catalogue", () => {
    expect(groupBySubject(subjects, units, ["retired-unit"])).toEqual([]);
  });
});

describe("orderForGrade", () => {
  it("puts the class's own grade first, then the rest by grade", () => {
    const mixed = [units[2], { id: "letters-1", subjectId: "hebrew", grade: 1 }, units[0]];
    expect(orderForGrade(mixed, 4).map((u) => u.id)).toEqual(["nouns-4", "letters-1", "verbs-5"]);
  });
});

describe("releasedOnly", () => {
  it("keeps every unit when there is no release list", () => {
    expect(releasedOnly(subjects, units, null)).toEqual({ subjects, units });
  });

  it("keeps only the released units, and the subjects that still have one", () => {
    expect(releasedOnly(subjects, units, ["nouns-4", "verbs-5"])).toEqual({ subjects: [subjects[0]], units: [units[0], units[2]] });
  });

  it("keeps catalogue order, not the order of the release list", () => {
    expect(releasedOnly(subjects, units, ["verbs-5", "nouns-4"]).units.map((u) => u.id)).toEqual(["nouns-4", "verbs-5"]);
  });
});
