// Device-only DataStore used until a Supabase project is configured.
// It follows the same access rules the RLS policies enforce, so screens behave the same in both modes.
import { DataError, type Attempt, type ClassRoom, type DataStore, type Profile, type Session } from "./types";

const KEY = "exam-prep:local-db:v1";

interface Db {
  profiles: Profile[];
  credentials: { email: string; profileId: string; salt: string; hash: string }[];
  classes: ClassRoom[];
  enrolments: { classId: string; studentId: string }[];
  attempts: Attempt[];
  sessionProfileId: string | null;
}

const empty = (): Db => ({ profiles: [], credentials: [], classes: [], enrolments: [], attempts: [], sessionProfileId: null });

function load(): Db {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...empty(), ...(JSON.parse(raw) as Partial<Db>) };
  } catch {
    // Corrupt or unavailable storage: start clean rather than crash the shell.
  }
  return empty();
}
function save(db: Db) {
  localStorage.setItem(KEY, JSON.stringify(db));
}

const id = () => crypto.randomUUID();
const now = () => new Date().toISOString();
const normName = (s: string) => s.trim().replace(/\s+/g, " ");
const normCode = (s: string) => s.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");

// No 0/O/1/I: the code is read aloud in a classroom and typed by nine-year-olds.
const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export function generateJoinCode(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  return Array.from(bytes, (b) => CODE_ALPHABET[b % CODE_ALPHABET.length]).join("");
}

async function hashPassword(password: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(`${salt}:${password}`);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

function sessionFor(db: Db, profile: Profile): Session {
  if (profile.role !== "student") return { profile };
  const enrolment = db.enrolments.find((e) => e.studentId === profile.id);
  return { profile, classRoom: db.classes.find((cl) => cl.id === enrolment?.classId) };
}

function requireProfile(db: Db): Profile {
  const profile = db.profiles.find((p) => p.id === db.sessionProfileId);
  if (!profile) throw new DataError("not_signed_in");
  return profile;
}

export function createLocalStore(): DataStore {
  return {
    mode: "local",

    async getSession() {
      const db = load();
      const profile = db.profiles.find((p) => p.id === db.sessionProfileId);
      return profile ? sessionFor(db, profile) : null;
    },

    async signOut() {
      const db = load();
      db.sessionProfileId = null;
      save(db);
    },

    async joinClass(joinCode, displayName) {
      const db = load();
      const name = normName(displayName);
      if (!name) throw new DataError("name_required");
      const classRoom = db.classes.find((cl) => cl.joinCode === normCode(joinCode));
      if (!classRoom) throw new DataError("class_not_found");
      // Same name in the same class is the same child coming back.
      const ids = new Set(db.enrolments.filter((e) => e.classId === classRoom.id).map((e) => e.studentId));
      let profile = db.profiles.find((p) => ids.has(p.id) && p.displayName === name);
      if (!profile) {
        profile = { id: id(), role: "student", displayName: name };
        db.profiles.push(profile);
        db.enrolments.push({ classId: classRoom.id, studentId: profile.id });
      }
      db.sessionProfileId = profile.id;
      save(db);
      return { profile, classRoom };
    },

    async signUpTeacher(email, password, displayName) {
      const db = load();
      const mail = email.trim().toLowerCase();
      if (db.credentials.some((cr) => cr.email === mail)) throw new DataError("email_taken");
      const profile: Profile = { id: id(), role: "teacher", displayName: normName(displayName) || mail };
      const salt = id();
      db.profiles.push(profile);
      db.credentials.push({ email: mail, profileId: profile.id, salt, hash: await hashPassword(password, salt) });
      db.sessionProfileId = profile.id;
      save(db);
      return { profile };
    },

    async signInTeacher(email, password) {
      const db = load();
      const cred = db.credentials.find((cr) => cr.email === email.trim().toLowerCase());
      if (!cred || cred.hash !== (await hashPassword(password, cred.salt))) throw new DataError("bad_credentials");
      const profile = db.profiles.find((p) => p.id === cred.profileId);
      if (!profile) throw new DataError("bad_credentials");
      db.sessionProfileId = profile.id;
      save(db);
      return { profile };
    },

    async listMyClasses() {
      const db = load();
      const me = requireProfile(db);
      return db.classes.filter((cl) => cl.teacherId === me.id);
    },

    async createClass(name) {
      const db = load();
      const me = requireProfile(db);
      if (me.role !== "teacher") throw new DataError("not_signed_in");
      let joinCode = generateJoinCode();
      while (db.classes.some((cl) => cl.joinCode === joinCode)) joinCode = generateJoinCode();
      const classRoom: ClassRoom = { id: id(), teacherId: me.id, name: normName(name), joinCode, unlockAll: false, createdAt: now() };
      db.classes.push(classRoom);
      save(db);
      return classRoom;
    },

    async setClassUnlockAll(classId, unlockAll) {
      const db = load();
      const me = requireProfile(db);
      const classRoom = db.classes.find((cl) => cl.id === classId && cl.teacherId === me.id);
      if (!classRoom) throw new DataError("class_not_found");
      classRoom.unlockAll = unlockAll;
      save(db);
    },

    async listRoster(classId) {
      const db = load();
      const me = requireProfile(db);
      if (!db.classes.some((cl) => cl.id === classId && cl.teacherId === me.id)) throw new DataError("class_not_found");
      return db.enrolments
        .filter((e) => e.classId === classId)
        .flatMap((e) => {
          const student = db.profiles.find((p) => p.id === e.studentId);
          return student ? [{ student, attempts: db.attempts.filter((a) => a.studentId === student.id) }] : [];
        });
    },

    async recordAttempt(attempt) {
      const db = load();
      const me = requireProfile(db);
      const row: Attempt = { ...attempt, id: id(), studentId: me.id, createdAt: now() };
      db.attempts.push(row);
      save(db);
      return row;
    },

    async listMyAttempts(unitId) {
      const db = load();
      const me = requireProfile(db);
      return db.attempts.filter((a) => a.studentId === me.id && a.unitId === unitId);
    },
  };
}
