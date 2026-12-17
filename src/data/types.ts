// Shapes shared by every DataStore implementation. They mirror the Postgres schema in
// supabase/migrations (camelCase here, snake_case there).

export type Role = "student" | "teacher" | "parent";
export type TeacherStatus = "pending" | "approved" | "rejected";

/**
 * Who is signed in. For a teacher this is their `profiles` row. For a student it is built from
 * their `students` row (id = student id, role = "student"): students have no account of their own.
 */
export interface Profile {
  id: string;
  role: Role;
  displayName: string;
  email?: string;
  /** Teachers only. Nothing but choosing a school is possible until an admin approves. */
  status?: TeacherStatus;
  isAdmin?: boolean;
  schoolId?: string | null;
}

export interface School {
  id: string;
  name: string;
  city: string;
}

/**
 * A teacher's request for a school that is not on the list: one per teacher. An admin adds the
 * school (which deletes the request and sets it as the teacher's school) or declines it.
 */
export interface SchoolRequest {
  teacherId: string;
  name: string;
  city: string;
  status: "pending" | "rejected";
  createdAt: string;
}

/** What the signed-out class picker may know about a class: its labels, nothing else. */
export interface ClassOption {
  id: string;
  grade: number;
  classNumber: number;
}

export interface ClassRoom extends ClassOption {
  teacherId: string;
  schoolId: string;
  /** The teacher's switch for reward sounds and vibration. Off: students cannot turn them on. */
  soundOn: boolean;
  createdAt: string;
}

/** A unit switched on for a class. No row means the class does not see the unit. */
export interface ClassUnit {
  classId: string;
  unitId: string;
  /** Teacher override: every level of this unit is open for the whole class. */
  unlockAll: boolean;
}

/** What an admin may know about a class: its labels, its teacher and how many students it has. */
export interface ClassOverview extends ClassOption {
  teacherId: string;
  schoolId: string;
  studentCount: number;
}

/** A student as an admin sees them: a name. Never the code, never attempts. */
export interface StudentName {
  id: string;
  displayName: string;
}

/** A child in a class. Created by the teacher; `code` is the child's only credential. */
export interface Student {
  id: string;
  classId: string;
  displayName: string;
  code: string;
}

export interface Session {
  profile: Profile;
  /** The class a student belongs to. Undefined for teachers. */
  classRoom?: ClassRoom;
  /** The student's school, or the school a teacher chose. */
  school?: School;
  /** Teachers only: their request for a school that is not listed, while it is open or declined. */
  schoolRequest?: SchoolRequest;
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

/** A teacher's new name for one student, from the bulk name editor. */
export interface StudentRename {
  studentId: string;
  displayName: string;
}

export interface RosterEntry {
  student: Student;
  attempts: Attempt[];
}

export type DataErrorCode =
  | "bad_code"
  | "too_many_attempts"
  | "class_taken"
  | "class_not_found"
  | "school_exists"
  | "email_taken"
  | "confirm_email"
  | "bad_credentials"
  | "weak_password"
  | "not_signed_in"
  | "not_allowed"
  | "captcha_failed"
  | "unknown";

/**
 * Fetches a captcha token for one sign-in attempt, only when the backend call needs one.
 * Resolves undefined when no captcha is configured; rejects when the check fails.
 */
export type CaptchaSource = () => Promise<string | undefined>;

export class DataError extends Error {
  constructor(
    public code: DataErrorCode,
    message?: string,
  ) {
    super(message ?? code);
  }
}

/** The only door between the UI and persistence. Screens never touch Supabase or localStorage. */
export interface DataStore {
  readonly mode: "local" | "supabase";
  /** Turnstile site key when sign-ins and sign-ups need a captcha token; null when they do not (demo mode, or not configured). */
  readonly captchaSiteKey: string | null;
  getSession(): Promise<Session | null>;
  signOut(): Promise<void>;

  // Signed-out pickers
  listSchools(): Promise<School[]>;
  listSchoolClasses(schoolId: string): Promise<ClassOption[]>;

  /** Student entry: the class they picked and the personal code from their teacher. */
  signInStudent(classId: string, code: string, captcha?: CaptchaSource): Promise<Session>;

  // Teacher entry
  /** Which sign-in methods the backend offers besides email + password. */
  authOptions(): Promise<{ google: boolean }>;
  /** Leaves the page for Google; the session exists when the browser comes back. */
  signInWithGoogle(): Promise<void>;
  signUpTeacher(email: string, password: string, displayName: string, captcha?: CaptchaSource): Promise<Session>;
  signInTeacher(email: string, password: string, captcha?: CaptchaSource): Promise<Session>;
  /** A teacher picks the school they teach at. Approval by an admin is a separate step. */
  requestSchool(schoolId: string): Promise<Session>;
  /** A teacher asks for a school that is not on the list. Clears the school they had chosen. */
  requestNewSchool(name: string, city: string): Promise<Session>;

  // Approved teacher
  listMyClasses(): Promise<ClassRoom[]>;
  /** `unitIds` are switched on for the new class: the units of its grade. */
  createClass(grade: number, classNumber: number, unitIds: string[]): Promise<ClassRoom>;
  /** The units that are on for a class. For its teacher, and for a student of that class. */
  listClassUnits(classId: string): Promise<ClassUnit[]>;
  setClassUnit(classId: string, unitId: string, on: boolean): Promise<void>;
  setClassUnitUnlockAll(classId: string, unitId: string, unlockAll: boolean): Promise<void>;
  /** The ids of the bonus games that are on for a class. For its teacher, and for a student of that class. */
  listClassBonusGames(classId: string): Promise<string[]>;
  setClassBonusGame(classId: string, gameId: string, on: boolean): Promise<void>;
  /** Reward sounds and vibration for a whole class. Only its teacher. */
  setClassSound(classId: string, soundOn: boolean): Promise<void>;
  listRoster(classId: string): Promise<RosterEntry[]>;
  addStudents(classId: string, displayNames: string[]): Promise<Student[]>;
  /** Removes the students and their progress. */
  removeStudents(studentIds: string[]): Promise<void>;
  /** New codes for lost or leaked ones; devices signed in with an old code are signed out. */
  regenerateStudentCodes(studentIds: string[]): Promise<void>;
  /** New display names, all or none. A name that is blank once its spaces are tidied is refused. */
  renameStudents(renames: StudentRename[]): Promise<void>;

  // Admin
  listTeachers(): Promise<Profile[]>;
  setTeacherStatus(teacherId: string, status: TeacherStatus): Promise<void>;
  setAdmin(teacherId: string, isAdmin: boolean): Promise<void>;
  createSchool(name: string, city: string): Promise<School>;
  /** Every open or declined school request. */
  listSchoolRequests(): Promise<SchoolRequest[]>;
  /**
   * Accept a request: with `schoolId`, the teacher meant that listed school; otherwise the school
   * is added as `name` and `city` (or the listed one with that name and city is used). It becomes
   * the teacher's school; the teacher's own approval stays a separate step.
   */
  approveSchoolRequest(teacherId: string, school: { schoolId: string } | { name: string; city: string }): Promise<string>;
  rejectSchoolRequest(teacherId: string): Promise<void>;
  /** Every class, for the control panel. */
  listAllClasses(): Promise<ClassOverview[]>;
  /** The names in one class, for the control panel. */
  listClassStudentNames(classId: string): Promise<StudentName[]>;

  // Student
  recordAttempt(attempt: NewAttempt): Promise<Attempt>;
  listMyAttempts(unitId: string): Promise<Attempt[]>;
}
