import { useTranslation } from "react-i18next";
import { useAdminActions } from "../../app/session";
import type { Profile, Session } from "../../data";

/** Approve, reject and grant admin: what an admin can do to another teacher's account. */
export default function TeacherActions({ session, teacher }: { session: Session; teacher: Profile }) {
  const { t } = useTranslation();
  const actions = useAdminActions();
  const busy = actions.setStatus.isPending || actions.setAdmin.isPending;
  const setStatus = (status: "approved" | "rejected") => actions.setStatus.mutate({ teacherId: teacher.id, status });

  // An admin cannot reject or demote themself: the last admin must not lock everyone out.
  if (teacher.id === session.profile.id) return null;
  return (
    <div className="actions">
      {teacher.status !== "approved" && (
        <button type="button" className="btn primary small" disabled={busy} onClick={() => setStatus("approved")}>
          {t("admin.approve")}
        </button>
      )}
      {teacher.status !== "rejected" && (
        <button type="button" className="btn small" disabled={busy} onClick={() => setStatus("rejected")}>
          {t("admin.reject")}
        </button>
      )}
      {teacher.status !== "pending" && (
        <button type="button" className="btn small" disabled={busy} onClick={() => actions.setAdmin.mutate({ teacherId: teacher.id, isAdmin: !teacher.isAdmin })}>
          {t(teacher.isAdmin ? "admin.removeAdmin" : "admin.makeAdmin")}
        </button>
      )}
      {(actions.setStatus.isError || actions.setAdmin.isError) && (
        <div className="err" role="alert">
          {t("common.error")}
        </div>
      )}
    </div>
  );
}
