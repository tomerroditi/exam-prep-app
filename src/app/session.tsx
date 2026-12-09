import { QueryClient, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo } from "react";
import { UNIT_ID } from "../content/nouns";
import { store, type NewAttempt, type Session, type TeacherStatus } from "../data";
import { buildProgress } from "../domain/progress";
import { RULES } from "../units/nouns/rules";

// Caching is decided by who owns the data (see the stack doc, "Caching").
export const staleTimes = {
  /** Question banks and explanations: same for everyone, changes rarely. */
  shared: 60 * 60 * 1000,
  /** Progress, attempts, rosters: in memory for the session only, refreshed often. */
  perUser: 30 * 1000,
} as const;

export const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: staleTimes.perUser, retry: 1 } },
});

const keys = {
  session: ["session"] as const,
  attempts: (studentId: string) => ["attempts", studentId, UNIT_ID] as const,
  classes: (teacherId: string) => ["classes", teacherId] as const,
  roster: (classId: string) => ["roster", classId] as const,
  schools: ["schools"] as const,
  schoolClasses: (schoolId: string) => ["schoolClasses", schoolId] as const,
  authOptions: ["authOptions"] as const,
  teachers: ["teachers"] as const,
};

export function useSession() {
  return useQuery({ queryKey: keys.session, queryFn: () => store.getSession(), staleTime: Infinity });
}

/** Call after any sign-in. Drops every cached row first: the device may be shared. */
export function useSetSession() {
  const qc = useQueryClient();
  return (session: Session | null) => {
    qc.removeQueries({ predicate: (q) => q.queryKey[0] !== keys.session[0] });
    qc.setQueryData(keys.session, session);
  };
}

export function useSignOut() {
  const setSession = useSetSession();
  return async () => {
    await store.signOut();
    setSession(null);
  };
}

export function useMyProgress(session: Session) {
  const query = useQuery({ queryKey: keys.attempts(session.profile.id), queryFn: () => store.listMyAttempts(UNIT_ID) });
  const progress = useMemo(() => buildProgress(query.data ?? [], RULES), [query.data]);
  return { ...query, progress };
}

export function useRecordAttempt(session: Session) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (attempt: NewAttempt) => store.recordAttempt(attempt),
    // Invalidate on write: the next read of progress comes from the store, not from a stale cache.
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.attempts(session.profile.id) }),
  });
}

/** Re-read the session from the store, e.g. to see whether an admin has approved the account. */
export function useRefreshSession() {
  const qc = useQueryClient();
  return () => qc.invalidateQueries({ queryKey: keys.session });
}

// Signed-out pickers. School and class labels are public, so they may be cached like shared data.
export function useSchools() {
  return useQuery({ queryKey: keys.schools, queryFn: () => store.listSchools() });
}
export function useSchoolClasses(schoolId: string) {
  return useQuery({ queryKey: keys.schoolClasses(schoolId), queryFn: () => store.listSchoolClasses(schoolId), enabled: !!schoolId });
}
export function useAuthOptions() {
  return useQuery({ queryKey: keys.authOptions, queryFn: () => store.authOptions(), staleTime: staleTimes.shared });
}

export function useMyClasses(session: Session) {
  return useQuery({ queryKey: keys.classes(session.profile.id), queryFn: () => store.listMyClasses() });
}
export function useCreateClass(session: Session) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (v: { grade: number; classNumber: number }) => store.createClass(v.grade, v.classNumber),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.classes(session.profile.id) }),
  });
}
export function useSetUnlockAll(session: Session) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (v: { classId: string; unlockAll: boolean }) => store.setClassUnlockAll(v.classId, v.unlockAll),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.classes(session.profile.id) }),
  });
}
export function useRoster(classId: string) {
  return useQuery({ queryKey: keys.roster(classId), queryFn: () => store.listRoster(classId) });
}
/** Add, remove and re-code students. Every write invalidates the roster it changed. */
export function useRosterActions(classId: string) {
  const qc = useQueryClient();
  const onSuccess = () => qc.invalidateQueries({ queryKey: keys.roster(classId) });
  return {
    add: useMutation({ mutationFn: (names: string[]) => store.addStudents(classId, names), onSuccess }),
    remove: useMutation({ mutationFn: (studentId: string) => store.removeStudent(studentId), onSuccess }),
    regenerate: useMutation({ mutationFn: (studentId: string) => store.regenerateStudentCode(studentId), onSuccess }),
  };
}

// Admin
export function useTeachers() {
  return useQuery({ queryKey: keys.teachers, queryFn: () => store.listTeachers() });
}
export function useAdminActions() {
  const qc = useQueryClient();
  const teachersChanged = () => qc.invalidateQueries({ queryKey: keys.teachers });
  return {
    setStatus: useMutation({ mutationFn: (v: { teacherId: string; status: TeacherStatus }) => store.setTeacherStatus(v.teacherId, v.status), onSuccess: teachersChanged }),
    setAdmin: useMutation({ mutationFn: (v: { teacherId: string; isAdmin: boolean }) => store.setAdmin(v.teacherId, v.isAdmin), onSuccess: teachersChanged }),
    createSchool: useMutation({
      mutationFn: (v: { name: string; city: string }) => store.createSchool(v.name, v.city),
      onSuccess: () => qc.invalidateQueries({ queryKey: keys.schools }),
    }),
  };
}
