import { QueryClient, useMutation, useQueries, useQuery, useQueryClient } from "@tanstack/react-query";
import { createContext, useContext, useMemo, type ReactNode } from "react";
import { store, type NewAttempt, type Session, type StudentRename, type TeacherStatus } from "../data";
import { buildProgress, type ProgressRules } from "../domain/progress";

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
  attempts: (studentId: string, unitId: string) => ["attempts", studentId, unitId] as const,
  classes: (teacherId: string) => ["classes", teacherId] as const,
  classUnits: (classId: string) => ["classUnits", classId] as const,
  classBonusGames: (classId: string) => ["classBonusGames", classId] as const,
  roster: (classId: string) => ["roster", classId] as const,
  schools: ["schools"] as const,
  schoolClasses: (schoolId: string) => ["schoolClasses", schoolId] as const,
  authOptions: ["authOptions"] as const,
  teachers: ["teachers"] as const,
  schoolRequests: ["schoolRequests"] as const,
  allClasses: ["allClasses"] as const,
  classStudentNames: (classId: string) => ["classStudentNames", classId] as const,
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

// Preview: a teacher looking at a unit the way a student sees it. Nothing is read from a
// student and nothing is saved, whatever the page inside does.
const PreviewContext = createContext(false);
export function PreviewProvider({ children }: { children: ReactNode }) {
  return <PreviewContext.Provider value={true}>{children}</PreviewContext.Provider>;
}
/** True inside a teacher's preview: say "nothing is saved" instead of "saved". */
export const usePreview = () => useContext(PreviewContext);

/** A student's progress in one unit, derived from their attempts by that unit's rules. In a preview it is empty. */
export function useMyProgress(session: Session, unitId: string, rules: ProgressRules) {
  const preview = usePreview();
  const query = useQuery({
    queryKey: preview ? (["preview", "attempts", unitId] as const) : keys.attempts(session.profile.id, unitId),
    queryFn: () => (preview ? Promise.resolve([]) : store.listMyAttempts(unitId)),
  });
  const progress = useMemo(() => buildProgress(query.data ?? [], rules), [query.data, rules]);
  return { ...query, progress };
}

/** Saves a finished round. In a preview it saves nothing. */
export function useRecordAttempt(session: Session) {
  const qc = useQueryClient();
  const preview = usePreview();
  return useMutation({
    mutationFn: async (attempt: NewAttempt) => {
      if (!preview) await store.recordAttempt(attempt);
    },
    // Invalidate on write: the next read of progress comes from the store, not from a stale cache.
    onSuccess: (_saved, attempt) => (preview ? undefined : qc.invalidateQueries({ queryKey: keys.attempts(session.profile.id, attempt.unitId) })),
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
    mutationFn: (v: { grade: number; classNumber: number; unitIds: string[] }) => store.createClass(v.grade, v.classNumber, v.unitIds),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.classes(session.profile.id) }),
  });
}

/** The teacher's switch for reward sounds and vibration in one class. */
export function useSetClassSound(session: Session) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (v: { classId: string; soundOn: boolean }) => store.setClassSound(v.classId, v.soundOn),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.classes(session.profile.id) }),
  });
}

/** The units that are on for a class: for its teacher, and for a student of that class. */
export function useClassUnits(classId: string) {
  return useQuery({ queryKey: keys.classUnits(classId), queryFn: () => store.listClassUnits(classId), enabled: !!classId });
}
/** Switch a unit on or off for a class, and set that unit's unlock-all. */
export function useClassUnitActions(classId: string) {
  const qc = useQueryClient();
  const onSuccess = () => qc.invalidateQueries({ queryKey: keys.classUnits(classId) });
  return {
    setOn: useMutation({ mutationFn: (v: { unitId: string; on: boolean }) => store.setClassUnit(classId, v.unitId, v.on), onSuccess }),
    setUnlockAll: useMutation({ mutationFn: (v: { unitId: string; unlockAll: boolean }) => store.setClassUnitUnlockAll(classId, v.unitId, v.unlockAll), onSuccess }),
  };
}
/** The ids of the bonus games that are on for a class: for its teacher, and for a student of that class. */
export function useClassBonusGames(classId: string) {
  return useQuery({ queryKey: keys.classBonusGames(classId), queryFn: () => store.listClassBonusGames(classId), enabled: !!classId });
}
/** Switch a bonus game on or off for a class. */
export function useSetClassBonusGame(classId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (v: { gameId: string; on: boolean }) => store.setClassBonusGame(classId, v.gameId, v.on),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.classBonusGames(classId) }),
  });
}
export function useRoster(classId: string) {
  return useQuery({ queryKey: keys.roster(classId), queryFn: () => store.listRoster(classId) });
}
/** How many students the given classes have in all, for the setup checklist. Shares the roster cache. */
export function useStudentCount(classIds: string[]) {
  return useQueries({
    queries: classIds.map((id) => ({ queryKey: keys.roster(id), queryFn: () => store.listRoster(id) })),
    combine: (results) => ({
      count: results.reduce((n, r) => n + (r.data?.length ?? 0), 0),
      isPending: results.some((r) => r.isPending),
    }),
  });
}
/** Add, remove, re-code and rename students, one or many. Every write invalidates the roster it changed. */
export function useRosterActions(classId: string) {
  const qc = useQueryClient();
  const onSuccess = () => qc.invalidateQueries({ queryKey: keys.roster(classId) });
  return {
    add: useMutation({ mutationFn: (names: string[]) => store.addStudents(classId, names), onSuccess }),
    remove: useMutation({ mutationFn: (studentIds: string[]) => store.removeStudents(studentIds), onSuccess }),
    regenerate: useMutation({ mutationFn: (studentIds: string[]) => store.regenerateStudentCodes(studentIds), onSuccess }),
    rename: useMutation({ mutationFn: (renames: StudentRename[]) => store.renameStudents(renames), onSuccess }),
  };
}

// Admin
export function useTeachers() {
  return useQuery({ queryKey: keys.teachers, queryFn: () => store.listTeachers() });
}
/** Every class with its teacher and a student count, for the control panel. */
export function useAllClasses() {
  return useQuery({ queryKey: keys.allClasses, queryFn: () => store.listAllClasses() });
}
/** The names in one class, for the control panel. Names only: no codes, no progress. */
export function useClassStudentNames(classId: string) {
  return useQuery({ queryKey: keys.classStudentNames(classId), queryFn: () => store.listClassStudentNames(classId), enabled: !!classId });
}
/** Teachers' requests for schools that are not listed, for the control panel. */
export function useSchoolRequests() {
  return useQuery({ queryKey: keys.schoolRequests, queryFn: () => store.listSchoolRequests() });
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
    // Approving can add a school and gives the teacher one: schools, requests and teachers all change.
    approveSchoolRequest: useMutation({
      mutationFn: (v: { teacherId: string; school: { schoolId: string } | { name: string; city: string } }) => store.approveSchoolRequest(v.teacherId, v.school),
      onSuccess: () => Promise.all([qc.invalidateQueries({ queryKey: keys.schools }), qc.invalidateQueries({ queryKey: keys.schoolRequests }), teachersChanged()]),
    }),
    rejectSchoolRequest: useMutation({
      mutationFn: (teacherId: string) => store.rejectSchoolRequest(teacherId),
      onSuccess: () => qc.invalidateQueries({ queryKey: keys.schoolRequests }),
    }),
  };
}
