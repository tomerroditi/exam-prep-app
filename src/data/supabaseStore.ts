// DataStore backed by Supabase. The browser talks to Postgres directly and RLS decides what
// comes back, so nothing here filters by "who am I" for security: the filters only narrow results.
import type { SupabaseClient } from "@supabase/supabase-js";
import { cleanStudentName } from "./names";
import { DataError, type Attempt, type CaptchaSource, type ClassRoom, type DataErrorCode, type ClassUnit, type DataStore, type Profile, type School, type SchoolRequest, type Session, type Student } from "./types";

/* eslint-disable @typescript-eslint/no-explicit-any */
const toProfile = (r: any): Profile => ({
  id: r.id,
  role: r.role,
  displayName: r.display_name,
  email: r.email ?? undefined,
  status: r.status,
  isAdmin: r.is_admin,
  schoolId: r.school_id,
});
const toSchool = (r: any): School => ({ id: r.id, name: r.name, city: r.city });
const toSchoolRequest = (r: any): SchoolRequest => ({ teacherId: r.teacher_id, name: r.name, city: r.city, status: r.status, createdAt: r.created_at });
const toClass = (r: any): ClassRoom => ({
  id: r.id,
  teacherId: r.teacher_id,
  schoolId: r.school_id,
  grade: r.grade,
  classNumber: r.class_number,
  soundOn: r.sound_on ?? true,
  createdAt: r.created_at,
});
const toClassUnit = (r: any): ClassUnit => ({ classId: r.class_id, unitId: r.unit_id, unlockAll: r.unlock_all });
const toStudent = (r: any): Student => ({ id: r.id, classId: r.class_id, displayName: r.display_name, code: r.code });
const toAttempt = (r: any): Attempt => ({
  id: r.id,
  studentId: r.student_id,
  unitId: r.unit_id,
  activityId: r.activity_id,
  level: r.level,
  score: r.score,
  correct: r.correct,
  total: r.total,
  topics: r.topics ?? {},
  createdAt: r.created_at,
});
// Supabase rejects a missing, expired or reused captcha token with this code.
const isCaptchaError = (error: { code?: string; message: string }) => error.code === "captcha_failed" || /captcha/i.test(error.message);
const fail = (error: { code?: string; message: string }): never => {
  throw new DataError(isCaptchaError(error) ? "captcha_failed" : "unknown", error.message);
};

/** Errors any auth call can return, before the ones particular to it. */
function authErrorCode(error: { code?: string; status?: number; message: string }, otherwise: DataErrorCode): DataErrorCode {
  if (isCaptchaError(error)) return "captcha_failed";
  // Supabase's per-address limits on sign-in, sign-up and confirmation emails.
  if (error.status === 429 || error.code?.startsWith("over_")) return "too_many_attempts";
  return otherwise;
}

/** A captcha token for the next auth call; a check that cannot run fails the attempt as a captcha error. */
async function captchaToken(captcha: CaptchaSource | undefined) {
  try {
    return await captcha?.();
  } catch (error) {
    throw new DataError("captcha_failed", error instanceof Error ? error.message : undefined);
  }
}

export function createSupabaseStore(sb: SupabaseClient, config: { url: string; anonKey: string; captchaSiteKey: string | null }): DataStore {
  async function currentSession(): Promise<Session | null> {
    const { data: auth } = await sb.auth.getUser();
    if (!auth.user) return null;

    if (auth.user.is_anonymous) {
      // A student: the anonymous session is linked to a students row by claim_student(), and
      // RLS shows this session that one row only. No link yet means not signed in.
      const { data: link } = await sb.from("student_sessions").select("student_id").eq("auth_user_id", auth.user.id).maybeSingle();
      if (!link) return null;
      const { data: row } = await sb.from("students").select("*, classes(*, schools(*))").eq("id", link.student_id).maybeSingle();
      if (!row) return null;
      const cls = (row as any).classes;
      return {
        profile: { id: row.id, role: "student", displayName: row.display_name },
        classRoom: cls ? toClass(cls) : undefined,
        school: cls?.schools ? toSchool(cls.schools) : undefined,
      };
    }

    const { data: profile } = await sb.from("profiles").select("*").eq("id", auth.user.id).maybeSingle();
    if (!profile) return null;
    let school: School | undefined;
    if (profile.school_id) {
      const { data } = await sb.from("schools").select("*").eq("id", profile.school_id).maybeSingle();
      if (data) school = toSchool(data);
    }
    // RLS shows a teacher their own request only.
    const { data: request } = await sb.from("school_requests").select("*").eq("teacher_id", profile.id).maybeSingle();
    return { profile: toProfile(profile), school, ...(request && { schoolRequest: toSchoolRequest(request) }) };
  }
  async function requireSession(): Promise<Session> {
    const session = await currentSession();
    if (!session) throw new DataError("not_signed_in");
    return session;
  }

  return {
    mode: "supabase",
    captchaSiteKey: config.captchaSiteKey,
    getSession: currentSession,

    async signOut() {
      const { data: auth } = await sb.auth.getUser();
      // Shared classroom device: drop the link so nothing of this child stays reachable.
      if (auth.user?.is_anonymous) await sb.from("student_sessions").delete().eq("auth_user_id", auth.user.id);
      await sb.auth.signOut();
    },

    async listSchools() {
      const { data, error } = await sb.from("schools").select("*").order("name");
      if (error) fail(error);
      return (data ?? []).map(toSchool);
    },

    async listSchoolClasses(schoolId) {
      const { data, error } = await sb.rpc("list_school_classes", { p_school: schoolId });
      if (error) fail(error);
      return ((data as any[]) ?? []).map((r) => ({ id: r.id, grade: r.grade, classNumber: r.class_number }));
    },

    async signInStudent(classId, code, captcha) {
      const { data: auth } = await sb.auth.getUser();
      if (!auth.user) {
        // Only creating the anonymous session needs the captcha; claim_student has its own limits.
        const { error } = await sb.auth.signInAnonymously({ options: { captchaToken: await captchaToken(captcha) } });
        if (error) fail(error);
      }
      const { data, error } = await sb.rpc("claim_student", { p_class: classId, p_code: code });
      if (error) fail(error);
      const result = data as { error?: string } | null;
      if (result?.error) throw new DataError(result.error === "too_many_attempts" ? "too_many_attempts" : "bad_code");
      return requireSession();
    },

    async authOptions() {
      try {
        const res = await fetch(`${config.url}/auth/v1/settings`, { headers: { apikey: config.anonKey } });
        const settings = (await res.json()) as { external?: { google?: boolean } };
        return { google: settings.external?.google === true };
      } catch {
        return { google: false };
      }
    },

    async signInWithGoogle() {
      const { error } = await sb.auth.signInWithOAuth({ provider: "google", options: { redirectTo: window.location.origin } });
      if (error) fail(error);
    },

    async signUpTeacher(email, password, displayName, captcha) {
      const { data, error } = await sb.auth.signUp({ email, password, options: { captchaToken: await captchaToken(captcha), data: { display_name: displayName, role: "teacher" } } });
      if (error) throw new DataError(authErrorCode(error, error.code === "user_already_exists" || /registered/i.test(error.message) ? "email_taken" : error.code === "weak_password" ? "weak_password" : "unknown"), error.message);
      // With "Confirm email" on, sign-up succeeds but there is no session until the link is clicked.
      if (!data.session) throw new DataError("confirm_email");
      return requireSession();
    },

    async signInTeacher(email, password, captcha) {
      const { error } = await sb.auth.signInWithPassword({ email, password, options: { captchaToken: await captchaToken(captcha) } });
      if (error) throw new DataError(authErrorCode(error, error.code === "email_not_confirmed" ? "confirm_email" : error.code === "invalid_credentials" ? "bad_credentials" : "unknown"), error.message);
      return requireSession();
    },

    async requestSchool(schoolId) {
      const { error } = await sb.rpc("request_school", { p_school: schoolId });
      if (error) throw new DataError(error.message.includes("not_allowed") ? "not_allowed" : "unknown", error.message);
      return requireSession();
    },

    async requestNewSchool(name, city) {
      const { error } = await sb.rpc("request_new_school", { p_name: name, p_city: city });
      if (error) throw new DataError(error.message.includes("school_exists") ? "school_exists" : error.message.includes("not_allowed") ? "not_allowed" : "unknown", error.message);
      return requireSession();
    },

    async listMyClasses() {
      const { profile } = await requireSession();
      const { data, error } = await sb.from("classes").select("*").eq("teacher_id", profile.id).order("grade").order("class_number");
      if (error) fail(error);
      return (data ?? []).map(toClass);
    },

    async createClass(grade, classNumber, unitIds) {
      const { profile } = await requireSession();
      const { data, error } = await sb
        .from("classes")
        .insert({ teacher_id: profile.id, school_id: profile.schoolId, grade, class_number: classNumber })
        .select()
        .single();
      // 23505: another teacher already registered this grade and number in the school.
      if (error) throw new DataError(error.code === "23505" ? "class_taken" : "unknown", error.message);
      const classRoom = toClass(data);
      // The class exists either way: if this fails, the teacher switches units on from the Units page.
      const units = [...new Set(unitIds)].map((unitId) => ({ class_id: classRoom.id, unit_id: unitId }));
      if (units.length) await sb.from("class_units").insert(units);
      return classRoom;
    },

    async listClassUnits(classId) {
      const { data, error } = await sb.from("class_units").select("*").eq("class_id", classId);
      if (error) fail(error);
      return (data ?? []).map(toClassUnit);
    },

    async setClassUnit(classId, unitId, on) {
      const { error } = on
        ? await sb.from("class_units").insert({ class_id: classId, unit_id: unitId })
        : await sb.from("class_units").delete().eq("class_id", classId).eq("unit_id", unitId);
      // 23505: the unit is already on, which is what was asked for.
      if (error && error.code !== "23505") fail(error);
    },

    async setClassUnitUnlockAll(classId, unitId, unlockAll) {
      const { error } = await sb.from("class_units").update({ unlock_all: unlockAll }).eq("class_id", classId).eq("unit_id", unitId);
      if (error) fail(error);
    },

    async listClassBonusGames(classId) {
      const { data, error } = await sb.from("class_bonus_games").select("game_id").eq("class_id", classId);
      if (error) fail(error);
      return (data ?? []).map((r) => r.game_id as string);
    },

    async setClassBonusGame(classId, gameId, on) {
      const { error } = on
        ? await sb.from("class_bonus_games").insert({ class_id: classId, game_id: gameId })
        : await sb.from("class_bonus_games").delete().eq("class_id", classId).eq("game_id", gameId);
      // 23505: the game is already on, which is what was asked for.
      if (error && error.code !== "23505") fail(error);
    },

    async setClassSound(classId, soundOn) {
      const { error } = await sb.from("classes").update({ sound_on: soundOn }).eq("id", classId);
      if (error) fail(error);
    },

    async listRoster(classId) {
      const { data: rows, error } = await sb.from("students").select("*").eq("class_id", classId);
      if (error) fail(error);
      const students = (rows ?? []).map(toStudent);
      if (!students.length) return [];
      // The API returns at most 1,000 rows a request, which an active class passes: read page by page.
      const PAGE = 1000;
      const all: Attempt[] = [];
      for (let from = 0; ; from += PAGE) {
        const { data: page, error: attemptsError } = await sb
          .from("attempts")
          .select("*")
          .in("student_id", students.map((s) => s.id))
          .order("created_at")
          .order("id")
          .range(from, from + PAGE - 1);
        if (attemptsError) fail(attemptsError);
        all.push(...(page ?? []).map(toAttempt));
        if ((page ?? []).length < PAGE) break;
      }
      return students.map((student) => ({ student, attempts: all.filter((a) => a.studentId === student.id) }));
    },

    async addStudents(classId, displayNames) {
      const names = displayNames.map(cleanStudentName).filter(Boolean);
      if (!names.length) return [];
      // The code is generated by a column default; a client may not supply one.
      const { data, error } = await sb
        .from("students")
        .insert(names.map((name) => ({ class_id: classId, display_name: name })))
        .select();
      if (error) fail(error);
      return (data ?? []).map(toStudent);
    },

    async removeStudents(studentIds) {
      if (!studentIds.length) return;
      const { error } = await sb.from("students").delete().in("id", studentIds);
      if (error) fail(error);
    },

    async regenerateStudentCodes(studentIds) {
      // One call per student: regenerate_student_code is the only way to change a code.
      const results = await Promise.all(studentIds.map((id) => sb.rpc("regenerate_student_code", { p_student: id })));
      const failed = results.find((r) => r.error);
      if (failed?.error) fail(failed.error);
    },

    async renameStudents(renames) {
      const wanted = renames.map((r) => ({ ...r, displayName: cleanStudentName(r.displayName) }));
      if (wanted.some((r) => !r.displayName)) throw new DataError("not_allowed");
      // One update per student (the teacher may update display_name only); RLS keeps it to their classes.
      const results = await Promise.all(
        wanted.map((r) => sb.from("students").update({ display_name: r.displayName }).eq("id", r.studentId).select("id")),
      );
      for (const r of results) {
        if (r.error) fail(r.error);
        if (!r.data?.length) throw new DataError("not_allowed");
      }
    },

    async listTeachers() {
      const { data, error } = await sb.from("profiles").select("*").eq("role", "teacher").order("created_at", { ascending: false });
      if (error) fail(error);
      return (data ?? []).map(toProfile);
    },

    async setTeacherStatus(teacherId, status) {
      const { error } = await sb.rpc("admin_set_teacher_status", { p_teacher: teacherId, p_status: status });
      if (error) fail(error);
    },

    async setAdmin(teacherId, isAdmin) {
      const { error } = await sb.rpc("admin_set_admin", { p_user: teacherId, p_is_admin: isAdmin });
      if (error) fail(error);
    },

    async createSchool(name, city) {
      const { data, error } = await sb.from("schools").insert({ name, city }).select().single();
      if (error) throw new DataError(error.code === "23505" ? "school_exists" : "unknown", error.message);
      return toSchool(data);
    },

    async listSchoolRequests() {
      const { data, error } = await sb.from("school_requests").select("*").order("created_at");
      if (error) fail(error);
      return (data ?? []).map(toSchoolRequest);
    },

    async approveSchoolRequest(teacherId, choice) {
      const { data, error } = await sb.rpc("admin_approve_school_request", {
        p_teacher: teacherId,
        p_school: "schoolId" in choice ? choice.schoolId : null,
        p_name: "name" in choice ? choice.name : "",
        p_city: "city" in choice ? choice.city : "",
      });
      if (error) fail(error);
      return data as string;
    },

    async rejectSchoolRequest(teacherId) {
      const { error } = await sb.rpc("admin_reject_school_request", { p_teacher: teacherId });
      if (error) fail(error);
    },

    async listAllClasses() {
      const { data, error } = await sb.rpc("admin_list_classes");
      if (error) fail(error);
      return ((data as any[]) ?? []).map((r) => ({ id: r.id, grade: r.grade, classNumber: r.class_number, teacherId: r.teacher_id, schoolId: r.school_id, studentCount: Number(r.student_count) }));
    },

    async listClassStudentNames(classId) {
      const { data, error } = await sb.rpc("admin_list_class_students", { p_class: classId });
      if (error) fail(error);
      return ((data as any[]) ?? []).map((r) => ({ id: r.id, displayName: r.display_name }));
    },

    async recordAttempt(attempt) {
      const { profile } = await requireSession();
      const { data, error } = await sb
        .from("attempts")
        .insert({
          student_id: profile.id,
          unit_id: attempt.unitId,
          activity_id: attempt.activityId,
          level: attempt.level,
          score: attempt.score,
          correct: attempt.correct,
          total: attempt.total,
          topics: attempt.topics,
        })
        .select()
        .single();
      if (error) fail(error);
      return toAttempt(data);
    },

    async listMyAttempts(unitId) {
      const { profile } = await requireSession();
      const { data, error } = await sb.from("attempts").select("*").eq("student_id", profile.id).eq("unit_id", unitId);
      if (error) fail(error);
      return (data ?? []).map(toAttempt);
    },
  };
}
