import { NavLink, Outlet } from "react-router";
import { useTranslation } from "react-i18next";
import { useSignOut } from "../../app/session";
import type { Session } from "../../data";

const navClass = ({ isActive }: { isActive: boolean }) => `btn small ${isActive ? "sel" : ""}`;

/** The frame around every teacher and control-panel page: where to go, who is signed in, the way out. */
export default function TeacherLayout({ session }: { session: Session }) {
  const { t } = useTranslation();
  const signOut = useSignOut();
  const { status, schoolId, isAdmin, displayName } = session.profile;
  const canTeach = status === "approved" && !!schoolId;
  return (
    <>
      <header className="shellbar">
        <nav className="navlinks" aria-label={t("nav.main")}>
          {canTeach && (
            <NavLink to="/teacher" className={navClass}>
              {t("nav.classes")}
            </NavLink>
          )}
          {isAdmin && (
            <NavLink to="/admin" className={navClass}>
              {t("nav.controlPanel")}
            </NavLink>
          )}
        </nav>
        <div className="who">
          <b dir="auto">{displayName}</b>
          <button type="button" className="btn small" onClick={() => void signOut()}>
            {t("common.signOut")}
          </button>
        </div>
      </header>
      <Outlet />
    </>
  );
}
