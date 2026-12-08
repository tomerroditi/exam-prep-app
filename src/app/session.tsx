import { QueryClient, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo } from "react";
import { UNIT_ID } from "../content/nouns";
import { store, type NewAttempt, type Session } from "../data";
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

export function useMyClasses(session: Session) {
  return useQuery({ queryKey: keys.classes(session.profile.id), queryFn: () => store.listMyClasses() });
}
export function useCreateClass(session: Session) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (name: string) => store.createClass(name),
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
