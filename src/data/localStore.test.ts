import { beforeEach, describe, expect, it } from "vitest";
import { createLocalStore } from "./localStore";
import { DataError } from "./types";

// The demo store keeps its database in localStorage; the tests run in Node, so give it a Map.
beforeEach(() => {
  const items = new Map<string, string>();
  globalThis.localStorage = {
    getItem: (k: string) => items.get(k) ?? null,
    setItem: (k: string, v: string) => void items.set(k, v),
    removeItem: (k: string) => void items.delete(k),
    clear: () => items.clear(),
    key: (i: number) => [...items.keys()][i] ?? null,
    get length() {
      return items.size;
    },
  };
});

const code = (p: Promise<unknown>) => p.then(() => "ok", (e: unknown) => (e instanceof DataError ? e.code : "thrown"));

/** The first account on the device is the admin; the second is a pending teacher, signed in. */
async function adminAndTeacher() {
  const store = createLocalStore();
  const admin = await store.signUpTeacher("admin@example.test", "secret-1", "Admin");
  const teacher = await store.signUpTeacher("t@example.test", "secret-2", "Teacher");
  const asAdmin = () => store.signInTeacher("admin@example.test", "secret-1");
  const asTeacher = () => store.signInTeacher("t@example.test", "secret-2");
  return { store, adminId: admin.profile.id, teacherId: teacher.profile.id, asAdmin, asTeacher };
}

describe("school requests in the demo store", () => {
  it("a teacher asks for a school that is not listed and an admin adds it", async () => {
    const { store, teacherId, asAdmin, asTeacher } = await adminAndTeacher();
    const asked = await store.requestNewSchool("  Oak   School ", "Haifa");
    expect(asked.schoolRequest).toMatchObject({ name: "Oak School", city: "Haifa", status: "pending" });
    expect(asked.profile.schoolId).toBeNull();

    await asAdmin();
    expect(await store.listSchoolRequests()).toHaveLength(1);
    const schoolId = await store.approveSchoolRequest(teacherId, { name: "Oak School", city: "Haifa" });
    expect(await store.listSchoolRequests()).toHaveLength(0);
    expect((await store.listSchools()).some((s) => s.id === schoolId && s.name === "Oak School")).toBe(true);

    const after = await asTeacher();
    expect(after.profile.schoolId).toBe(schoolId);
    expect(after.profile.status).toBe("pending");
    expect(after.schoolRequest).toBeUndefined();
  });

  it("an admin can point a request at a listed school instead of adding a duplicate", async () => {
    const { store, teacherId, asAdmin, asTeacher } = await adminAndTeacher();
    await store.requestNewSchool("Demo skool", "");
    await asAdmin();
    const [demo] = await store.listSchools();
    expect(await store.approveSchoolRequest(teacherId, { schoolId: demo.id })).toBe(demo.id);
    expect(await store.listSchools()).toHaveLength(1);
    expect((await asTeacher()).profile.schoolId).toBe(demo.id);
  });

  it("a declined request stays visible to the teacher until they choose a school", async () => {
    const { store, teacherId, asAdmin, asTeacher } = await adminAndTeacher();
    await store.requestNewSchool("Oak School", "");
    await asAdmin();
    await store.rejectSchoolRequest(teacherId);
    expect((await asTeacher()).schoolRequest?.status).toBe("rejected");
    const [demo] = await store.listSchools();
    expect((await store.requestSchool(demo.id)).schoolRequest).toBeUndefined();
  });

  it("refuses a listed school, a blank name, a teacher deciding, and an approved teacher asking", async () => {
    const { store, teacherId, asAdmin } = await adminAndTeacher();
    const [demo] = await store.listSchools();
    expect(await code(store.requestNewSchool(demo.name, demo.city))).toBe("school_exists");
    expect(await code(store.requestNewSchool("   ", ""))).toBe("not_allowed");
    await store.requestNewSchool("Oak School", "");
    expect(await code(store.listSchoolRequests())).toBe("not_allowed");
    expect(await code(store.approveSchoolRequest(teacherId, { name: "Oak School", city: "" }))).toBe("not_allowed");
    expect(await code(store.rejectSchoolRequest(teacherId))).toBe("not_allowed");

    await asAdmin();
    await store.requestSchool(demo.id);
    expect(await code(store.requestNewSchool("Elm School", ""))).toBe("not_allowed");
  });
});

/** An approved teacher with one class of three students, signed in. */
async function classOfThree() {
  const { store, teacherId, asAdmin, asTeacher } = await adminAndTeacher();
  await asAdmin();
  const [demo] = await store.listSchools();
  await asTeacher();
  await store.requestSchool(demo.id);
  await asAdmin();
  await store.setTeacherStatus(teacherId, "approved");
  await asTeacher();
  const classRoom = await store.createClass(4, 1, []);
  const [a, b, c] = await store.addStudents(classRoom.id, ["Dana", "Noa", "Omer"]);
  return { store, classId: classRoom.id, a, b, c, asAdmin, asTeacher };
}

const rosterOf = async (store: ReturnType<typeof createLocalStore>, classId: string) =>
  (await store.listRoster(classId)).map((e) => e.student);

describe("editing many students at once in the demo store", () => {
  it("removes the chosen students and keeps the rest", async () => {
    const { store, classId, a, b, c } = await classOfThree();
    await store.removeStudents([a.id, c.id]);
    expect((await rosterOf(store, classId)).map((s) => s.id)).toEqual([b.id]);
  });

  it("gives every chosen student a new code and leaves the others alone", async () => {
    const { store, classId, a, b, c } = await classOfThree();
    await store.regenerateStudentCodes([a.id, b.id]);
    const after = await rosterOf(store, classId);
    const codeOf = (id: string) => after.find((s) => s.id === id)?.code;
    expect(codeOf(a.id)).not.toBe(a.code);
    expect(codeOf(b.id)).not.toBe(b.code);
    expect(codeOf(c.id)).toBe(c.code);
  });

  it("renames several students in one save, tidying the spaces", async () => {
    const { store, classId, a, b, c } = await classOfThree();
    await store.renameStudents([
      { studentId: a.id, displayName: "  Dana   Levi " },
      { studentId: c.id, displayName: "Omer K" },
    ]);
    const names = Object.fromEntries((await rosterOf(store, classId)).map((s) => [s.id, s.displayName]));
    expect(names).toEqual({ [a.id]: "Dana Levi", [b.id]: "Noa", [c.id]: "Omer K" });
  });

  it("adds a pasted numbered list as clean names", async () => {
    const { store, classId } = await classOfThree();
    const added = await store.addStudents(classId, ["1. Yael Shemesh", "2) Avi Bar.", "  - ", "3"]);
    expect(added.map((s) => s.displayName)).toEqual(["Yael Shemesh", "Avi Bar"]);
  });

  it("cleans renamed names the same way", async () => {
    const { store, classId, a } = await classOfThree();
    await store.renameStudents([{ studentId: a.id, displayName: "4. Dana Levi." }]);
    expect((await rosterOf(store, classId)).find((s) => s.id === a.id)?.displayName).toBe("Dana Levi");
  });

  it("refuses a blank name and changes nothing", async () => {
    const { store, classId, a, b } = await classOfThree();
    expect(await code(store.renameStudents([{ studentId: a.id, displayName: "Dana L" }, { studentId: b.id, displayName: "   " }]))).toBe("not_allowed");
    expect((await rosterOf(store, classId)).map((s) => s.displayName).sort()).toEqual(["Dana", "Noa", "Omer"]);
  });

  it("refuses students of a class the teacher does not own", async () => {
    const { store, a, asAdmin } = await classOfThree();
    await asAdmin();
    expect(await code(store.removeStudents([a.id]))).not.toBe("ok");
    expect(await code(store.regenerateStudentCodes([a.id]))).not.toBe("ok");
    expect(await code(store.renameStudents([{ studentId: a.id, displayName: "X" }]))).not.toBe("ok");
  });
});
