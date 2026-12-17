// Device-only DataStore used when no Supabase project is configured (demo mode).
// It follows the same access rules the RLS policies enforce, so screens behave the same in both
// modes. One difference, so a demo is usable alone: the first teacher account on the device
// becomes an approved admin.
import { DataError, type Attempt, type ClassRoom, type ClassUnit, type DataStore, type Profile, type School, type SchoolRequest, type Session, type Student } from "./types";
import { cleanStudentName } from "./names";

const KEY = "exam-prep:local-db:v2";

interface Db {
  profiles: Profile[];
  credentials: { email: string; profileId: string; salt: string; hash: string }[];
  schools: School[];
  schoolRequests: SchoolRequest[];
  classes: ClassRoom[];
  classUnits: ClassUnit[];
  classBonusGames: { classId: string; gameId: string }[];
  students: Student[];
  attempts: Attempt[];
  session: { kind: "teacher" | "student"; id: string } | null;
}

const id = () => crypto.randomUUID();
const now = () => new Date().toISOString();
const normName = (s: string) => s.trim().replace(/\s+/g, " ");
const normCode = (s: string) => s.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");

const empty = (): Db => ({
  profiles: [],
  credentials: [],
  schools: [{ id: id(), name: "בית ספר לדוגמה · Demo school", city: "" }],
  schoolRequests: [],
  classes: [],
  classUnits: [],
  classBonusGames: [],
  students: [],
  attempts: [],
  session: null,
});

function load(): Db {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const saved = JSON.parse(raw) as Partial<Db>;
      const db = { ...empty(), ...saved };
      // A demo saved before units were per class: its classes were using the one unit there was,
      // and unlock-all was a switch on the class.
      if (!saved.classUnits)
        db.classUnits = db.classes.map((cl) => ({ classId: cl.id, unitId: "he-nouns-grade4", unlockAll: (cl as { unlockAll?: boolean }).unlockAll ?? false }));
      // A demo saved before the class Sound switch: sound was always on.
      for (const cl of db.classes) cl.soundOn ??= true;
      return db;
    }
  } catch {
    // Corrupt or unavailable storage: start clean rather than crash the shell.
  }
  const db = empty();
  save(db);
  return db;
}
function save(db: Db) {
  try {
    localStorage.setItem(KEY, JSON.stringify(db));
  } catch {
    // Storage unavailable (private mode): the demo lasts as long as the page.
  }
}

// No 0/O/1/I: the code is read from a printed slip and typed by nine-year-olds.
const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export function generateStudentCode(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  return Array.from(bytes, (b) => CODE_ALPHABET[b % CODE_ALPHABET.length]).join("");
}

async function hashPassword(password: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(`${salt}:${password}`);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

function currentSession(db: Db): Session | null {
  if (!db.session) return null;
  if (db.session.kind === "student") {
    const student = db.students.find((s) => s.id === db.session?.id);
    if (!student) return null;
    const classRoom = db.classes.find((cl) => cl.id === student.classId);
    return {
      profile: { id: student.id, role: "student", displayName: student.displayName },
      classRoom,
      school: db.schools.find((s) => s.id === classRoom?.schoolId),
    };
  }
  const profile = db.profiles.find((p) => p.id === db.session?.id);
  if (!profile) return null;
  const schoolRequest = db.schoolRequests.find((r) => r.teacherId === profile.id);
  return { profile, school: db.schools.find((s) => s.id === profile.schoolId), ...(schoolRequest && { schoolRequest }) };
}

function requireTeacher(db: Db): Profile {
  const profile = db.session?.kind === "teacher" ? db.profiles.find((p) => p.id === db.session?.id) : undefined;
  if (!profile) throw new DataError("not_signed_in");
  return profile;
}
function requireApproved(db: Db): Profile {
  const me = requireTeacher(db);
  if (me.status !== "approved") throw new DataError("not_allowed");
  return me;
}
function requireAdmin(db: Db): Profile {
  const me = requireTeacher(db);
  if (!me.isAdmin) throw new DataError("not_allowed");
  return me;
}
function requireOwnClass(db: Db, classId: string): ClassRoom {
  const me = requireApproved(db);
  const classRoom = db.classes.find((cl) => cl.id === classId && cl.teacherId === me.id);
  if (!classRoom) throw new DataError("class_not_found");
  return classRoom;
}
/** The students with these ids, in order, each in a class the signed-in teacher owns. */
function ownStudents(db: Db, studentIds: string[]): Student[] {
  return studentIds.map((studentId) => {
    const student = db.students.find((s) => s.id === studentId);
    if (!student) throw new DataError("not_allowed");
    requireOwnClass(db, student.classId);
    return student;
  });
}
function requireStudentId(db: Db): string {
  if (db.session?.kind !== "student") throw new DataError("not_signed_in");
  return db.session.id;
}

export function createLocalStore(): DataStore {
  return {
    mode: "local",
    captchaSiteKey: null,

    async getSession() {
      return currentSession(load());
    },

    async signOut() {
      const db = load();
      db.session = null;
      save(db);
    },

    async listSchools() {
      return [...load().schools].sort((a, b) => a.name.localeCompare(b.name, "he"));
    },

    async listSchoolClasses(schoolId) {
      return load()
        .classes.filter((cl) => cl.schoolId === schoolId)
        .map(({ id: classId, grade, classNumber }) => ({ id: classId, grade, classNumber }))
        .sort((a, b) => a.grade - b.grade || a.classNumber - b.classNumber);
    },

    async signInStudent(classId, code) {
      const db = load();
      const student = db.students.find((s) => s.classId === classId && s.code === normCode(code));
      if (!student) throw new DataError("bad_code");
      db.session = { kind: "student", id: student.id };
      save(db);
      return currentSession(db) as Session;
    },

    async authOptions() {
      return { google: false };
    },

    async signInWithGoogle() {
      throw new DataError("not_allowed");
    },

    async signUpTeacher(email, password, displayName) {
      const db = load();
      const mail = email.trim().toLowerCase();
      if (db.credentials.some((cr) => cr.email === mail)) throw new DataError("email_taken");
      const first = !db.profiles.some((p) => p.role === "teacher");
      const profile: Profile = {
        id: id(),
        role: "teacher",
        displayName: normName(displayName) || mail,
        email: mail,
        status: first ? "approved" : "pending",
        isAdmin: first,
        schoolId: null,
      };
      const salt = id();
      db.profiles.push(profile);
      db.credentials.push({ email: mail, profileId: profile.id, salt, hash: await hashPassword(password, salt) });
      db.session = { kind: "teacher", id: profile.id };
      save(db);
      return { profile };
    },

    async signInTeacher(email, password) {
      const db = load();
      const cred = db.credentials.find((cr) => cr.email === email.trim().toLowerCase());
      if (!cred || cred.hash !== (await hashPassword(password, cred.salt))) throw new DataError("bad_credentials");
      if (!db.profiles.some((p) => p.id === cred.profileId)) throw new DataError("bad_credentials");
      db.session = { kind: "teacher", id: cred.profileId };
      save(db);
      return currentSession(db) as Session;
    },

    async requestSchool(schoolId) {
      const db = load();
      const me = requireTeacher(db);
      if (!db.schools.some((s) => s.id === schoolId)) throw new DataError("not_allowed");
      if (me.status === "approved" && me.schoolId) throw new DataError("not_allowed");
      me.schoolId = schoolId;
      if (me.status === "rejected") me.status = "pending";
      db.schoolRequests = db.schoolRequests.filter((r) => r.teacherId !== me.id);
      save(db);
      return currentSession(db) as Session;
    },

    async requestNewSchool(name, city) {
      const db = load();
      const me = requireTeacher(db);
      const wanted = { name: normName(name), city: normName(city) };
      if (!wanted.name) throw new DataError("not_allowed");
      if (db.schools.some((s) => s.name === wanted.name && s.city === wanted.city)) throw new DataError("school_exists");
      if (me.status === "approved" && me.schoolId) throw new DataError("not_allowed");
      me.schoolId = null;
      if (me.status === "rejected") me.status = "pending";
      db.schoolRequests = db.schoolRequests.filter((r) => r.teacherId !== me.id);
      db.schoolRequests.push({ teacherId: me.id, ...wanted, status: "pending", createdAt: now() });
      save(db);
      return currentSession(db) as Session;
    },

    async listMyClasses() {
      const db = load();
      const me = requireTeacher(db);
      return db.classes.filter((cl) => cl.teacherId === me.id).sort((a, b) => a.grade - b.grade || a.classNumber - b.classNumber);
    },

    async createClass(grade, classNumber, unitIds) {
      const db = load();
      const me = requireApproved(db);
      if (!me.schoolId) throw new DataError("not_allowed");
      if (db.classes.some((cl) => cl.schoolId === me.schoolId && cl.grade === grade && cl.classNumber === classNumber)) throw new DataError("class_taken");
      const classRoom: ClassRoom = { id: id(), teacherId: me.id, schoolId: me.schoolId, grade, classNumber, soundOn: true, createdAt: now() };
      db.classes.push(classRoom);
      for (const unitId of new Set(unitIds)) db.classUnits.push({ classId: classRoom.id, unitId, unlockAll: false });
      save(db);
      return classRoom;
    },

    async listClassUnits(classId) {
      const db = load();
      // The class's teacher, or a student of that class. Anyone else gets nothing, as under RLS.
      const student = db.session?.kind === "student" ? db.students.find((s) => s.id === db.session?.id) : undefined;
      if (student?.classId !== classId) requireOwnClass(db, classId);
      return db.classUnits.filter((cu) => cu.classId === classId);
    },

    async setClassUnit(classId, unitId, on) {
      const db = load();
      requireOwnClass(db, classId);
      const exists = db.classUnits.some((cu) => cu.classId === classId && cu.unitId === unitId);
      if (on && !exists) db.classUnits.push({ classId, unitId, unlockAll: false });
      if (!on) db.classUnits = db.classUnits.filter((cu) => !(cu.classId === classId && cu.unitId === unitId));
      save(db);
    },

    async setClassUnitUnlockAll(classId, unitId, unlockAll) {
      const db = load();
      requireOwnClass(db, classId);
      const row = db.classUnits.find((cu) => cu.classId === classId && cu.unitId === unitId);
      if (!row) throw new DataError("not_allowed");
      row.unlockAll = unlockAll;
      save(db);
    },

    async listClassBonusGames(classId) {
      const db = load();
      const student = db.session?.kind === "student" ? db.students.find((s) => s.id === db.session?.id) : undefined;
      if (student?.classId !== classId) requireOwnClass(db, classId);
      return db.classBonusGames.filter((g) => g.classId === classId).map((g) => g.gameId);
    },

    async setClassBonusGame(classId, gameId, on) {
      const db = load();
      requireOwnClass(db, classId);
      const exists = db.classBonusGames.some((g) => g.classId === classId && g.gameId === gameId);
      if (on && !exists) db.classBonusGames.push({ classId, gameId });
      if (!on) db.classBonusGames = db.classBonusGames.filter((g) => !(g.classId === classId && g.gameId === gameId));
      save(db);
    },

    async setClassSound(classId, soundOn) {
      const db = load();
      requireOwnClass(db, classId).soundOn = soundOn;
      save(db);
    },

    async listRoster(classId) {
      const db = load();
      requireOwnClass(db, classId);
      return db.students.filter((s) => s.classId === classId).map((student) => ({ student, attempts: db.attempts.filter((a) => a.studentId === student.id) }));
    },

    async addStudents(classId, displayNames) {
      const db = load();
      requireOwnClass(db, classId);
      const added = displayNames
        .map(cleanStudentName)
        .filter(Boolean)
        .map((displayName): Student => {
          let code = generateStudentCode();
          while (db.students.some((s) => s.classId === classId && s.code === code)) code = generateStudentCode();
          const student = { id: id(), classId, displayName, code };
          db.students.push(student);
          return student;
        });
      save(db);
      return added;
    },

    async removeStudents(studentIds) {
      const db = load();
      const gone = new Set(ownStudents(db, studentIds).map((s) => s.id));
      db.students = db.students.filter((s) => !gone.has(s.id));
      db.attempts = db.attempts.filter((a) => !gone.has(a.studentId));
      save(db);
    },

    async regenerateStudentCodes(studentIds) {
      const db = load();
      for (const student of ownStudents(db, studentIds)) {
        let code = generateStudentCode();
        while (db.students.some((s) => s.classId === student.classId && s.code === code)) code = generateStudentCode();
        student.code = code;
      }
      save(db);
    },

    async renameStudents(renames) {
      const db = load();
      const wanted = renames.map((r) => ({ ...r, displayName: cleanStudentName(r.displayName) }));
      if (wanted.some((r) => !r.displayName)) throw new DataError("not_allowed");
      const students = ownStudents(db, wanted.map((r) => r.studentId));
      wanted.forEach((r, i) => (students[i].displayName = r.displayName));
      save(db);
    },

    async listTeachers() {
      const db = load();
      requireAdmin(db);
      return db.profiles.filter((p) => p.role === "teacher").reverse();
    },

    async setTeacherStatus(teacherId, status) {
      const db = load();
      requireAdmin(db);
      const teacher = db.profiles.find((p) => p.id === teacherId && p.role === "teacher");
      if (!teacher) throw new DataError("not_allowed");
      teacher.status = status;
      save(db);
    },

    async setAdmin(teacherId, isAdmin) {
      const db = load();
      const me = requireAdmin(db);
      // An admin cannot remove their own flag, so the last admin cannot lock everyone out.
      if (me.id === teacherId && !isAdmin) throw new DataError("not_allowed");
      const teacher = db.profiles.find((p) => p.id === teacherId && p.role === "teacher");
      if (!teacher) throw new DataError("not_allowed");
      teacher.isAdmin = isAdmin;
      if (isAdmin) teacher.status = "approved";
      save(db);
    },

    async createSchool(name, city) {
      const db = load();
      requireAdmin(db);
      const school: School = { id: id(), name: normName(name), city: normName(city) };
      if (db.schools.some((s) => s.name === school.name && s.city === school.city)) throw new DataError("school_exists");
      db.schools.push(school);
      save(db);
      return school;
    },

    async listSchoolRequests() {
      const db = load();
      requireAdmin(db);
      return [...db.schoolRequests].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    },

    async approveSchoolRequest(teacherId, choice) {
      const db = load();
      requireAdmin(db);
      if (!db.schoolRequests.some((r) => r.teacherId === teacherId)) throw new DataError("not_allowed");
      let school: School | undefined;
      if ("schoolId" in choice) {
        school = db.schools.find((s) => s.id === choice.schoolId);
        if (!school) throw new DataError("not_allowed");
      } else {
        const wanted = { name: normName(choice.name), city: normName(choice.city) };
        if (!wanted.name) throw new DataError("not_allowed");
        school = db.schools.find((s) => s.name === wanted.name && s.city === wanted.city);
        if (!school) {
          school = { id: id(), ...wanted };
          db.schools.push(school);
        }
      }
      const teacher = db.profiles.find((p) => p.id === teacherId && p.role === "teacher");
      if (teacher) teacher.schoolId = school.id;
      db.schoolRequests = db.schoolRequests.filter((r) => r.teacherId !== teacherId);
      save(db);
      return school.id;
    },

    async rejectSchoolRequest(teacherId) {
      const db = load();
      requireAdmin(db);
      const request = db.schoolRequests.find((r) => r.teacherId === teacherId);
      if (!request) throw new DataError("not_allowed");
      request.status = "rejected";
      save(db);
    },

    async listAllClasses() {
      const db = load();
      requireAdmin(db);
      return db.classes
        .map(({ id: classId, grade, classNumber, teacherId, schoolId }) => ({ id: classId, grade, classNumber, teacherId, schoolId, studentCount: db.students.filter((s) => s.classId === classId).length }))
        .sort((a, b) => a.grade - b.grade || a.classNumber - b.classNumber);
    },

    async listClassStudentNames(classId) {
      const db = load();
      requireAdmin(db);
      // Names only: an admin never gets the personal code.
      return db.students
        .filter((s) => s.classId === classId)
        .map(({ id: studentId, displayName }) => ({ id: studentId, displayName }))
        .sort((a, b) => a.displayName.localeCompare(b.displayName, "he"));
    },

    async recordAttempt(attempt) {
      const db = load();
      const row: Attempt = { ...attempt, id: id(), studentId: requireStudentId(db), createdAt: now() };
      db.attempts.push(row);
      save(db);
      return row;
    },

    async listMyAttempts(unitId) {
      const db = load();
      const me = requireStudentId(db);
      return db.attempts.filter((a) => a.studentId === me && a.unitId === unitId);
    },
  };
}
