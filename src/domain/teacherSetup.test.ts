import { describe, expect, it } from "vitest";
import { teacherSetup, type SetupFacts } from "./teacherSetup";

const facts = (over: Partial<SetupFacts>): SetupFacts => ({ hasSchool: false, status: "pending", classCount: 0, studentCount: 0, ...over });
const done = (f: SetupFacts) => teacherSetup(f).steps.filter((s) => s.done).map((s) => s.id);

describe("teacherSetup", () => {
  it("starts at choosing a school", () => {
    const s = teacherSetup(facts({}));
    expect(s.next).toBe("school");
    expect(done(facts({}))).toEqual([]);
  });

  it("waits for approval once the school is chosen", () => {
    expect(teacherSetup(facts({ hasSchool: true })).next).toBe("approval");
  });

  it("sends a rejected teacher back to choosing a school", () => {
    const f = facts({ hasSchool: true, status: "rejected" });
    expect(teacherSetup(f).next).toBe("school");
    expect(done(f)).toEqual([]);
  });

  it("an approved account without a school (a hand-made admin) still has to choose one", () => {
    const f = facts({ status: "approved" });
    expect(teacherSetup(f).next).toBe("school");
    expect(done(f)).toEqual(["approval"]);
  });

  it("then a class, then students", () => {
    expect(teacherSetup(facts({ hasSchool: true, status: "approved" })).next).toBe("class");
    expect(teacherSetup(facts({ hasSchool: true, status: "approved", classCount: 1 })).next).toBe("students");
  });

  it("is complete when a class has students", () => {
    const s = teacherSetup(facts({ hasSchool: true, status: "approved", classCount: 2, studentCount: 25 }));
    expect(s.next).toBeNull();
    expect(s.complete).toBe(true);
    expect(s.steps.map((x) => x.id)).toEqual(["school", "approval", "class", "students"]);
  });

  it("students do not count without a class", () => {
    expect(teacherSetup(facts({ hasSchool: true, status: "approved", studentCount: 3 })).next).toBe("class");
  });
});
