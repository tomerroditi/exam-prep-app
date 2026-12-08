// Shapes shared by every DataStore implementation. They mirror the Postgres schema in
// supabase/migrations (camelCase here, snake_case there).

export type Role = "student" | "teacher" | "parent";

export interface Profile {
  id: string;
  role: Role;
  displayName: string;
}

export interface ClassRoom {
  id: string;
  teacherId: string;
  name: string;
  /** Short code a student types to join. Not a secret: it grants enrolment, nothing else. */
  joinCode: string;
  /** Teacher override: every level is open for the whole class. */
  unlockAll: boolean;
  createdAt: string;
}

export interface Session {
  profile: Profile;
  /** The class a student is enrolled in. Undefined for teachers. */
  classRoom?: ClassRoom;
}

export interface TopicTally {
  ok: number;
  bad: number;
}

/** One finished round of one activity. Append-only; progress is always derived from these. */
export interface Attempt {
  id: string;
  studentId: string;
  unitId: string;
  activityId: string;
  level: number;
  /** 0-100. */
  score: number;
  correct: number;
  total: number;
  topics: Record<string, TopicTally>;
  createdAt: string;
}
export type NewAttempt = Omit<Attempt, "id" | "studentId" | "createdAt">;

export interface RosterEntry {
  student: Profile;
  attempts: Attempt[];
}

export class DataError extends Error {
  constructor(
    public code: "class_not_found" | "email_taken" | "confirm_email" | "bad_credentials" | "not_signed_in" | "name_required" | "unknown",
    message?: string,
  ) {
    super(message ?? code);
  }
}

/** The only door between the UI and persistence. Screens never touch Supabase or localStorage. */
export interface DataStore {
  readonly mode: "local" | "supabase";
  getSession(): Promise<Session | null>;
  signOut(): Promise<void>;

  /** Student entry: no email or password, just a class code and a name. */
  joinClass(joinCode: string, displayName: string): Promise<Session>;
  signUpTeacher(email: string, password: string, displayName: string): Promise<Session>;
  signInTeacher(email: string, password: string): Promise<Session>;

  listMyClasses(): Promise<ClassRoom[]>;
  createClass(name: string): Promise<ClassRoom>;
  setClassUnlockAll(classId: string, unlockAll: boolean): Promise<void>;
  listRoster(classId: string): Promise<RosterEntry[]>;

  recordAttempt(attempt: NewAttempt): Promise<Attempt>;
  listMyAttempts(unitId: string): Promise<Attempt[]>;
}
