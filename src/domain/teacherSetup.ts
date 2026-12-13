import type { TeacherStatus } from "../data/types";

/** The steps between signing up and a class that can play, in order. */
export type SetupStepId = "school" | "approval" | "class" | "students";

/** What the setup checklist needs to know about a teacher. */
export interface SetupFacts {
  hasSchool: boolean;
  status: TeacherStatus;
  classCount: number;
  /** Students across all of the teacher's classes. */
  studentCount: number;
}

export interface SetupStep {
  id: SetupStepId;
  done: boolean;
}

export interface TeacherSetup {
  steps: SetupStep[];
  /** The first step not done yet, or null when setup is complete. */
  next: SetupStepId | null;
  complete: boolean;
}

/** The teacher's setup checklist: which steps are done and which one comes next. */
export function teacherSetup(f: SetupFacts): TeacherSetup {
  // A rejected teacher chooses a school again, which sends the account back for approval.
  const school = f.hasSchool && f.status !== "rejected";
  const approval = f.status === "approved";
  const cls = f.classCount > 0;
  const steps: SetupStep[] = [
    { id: "school", done: school },
    { id: "approval", done: approval },
    { id: "class", done: cls },
    { id: "students", done: cls && f.studentCount > 0 },
  ];
  const next = steps.find((s) => !s.done)?.id ?? null;
  return { steps, next, complete: next === null };
}
