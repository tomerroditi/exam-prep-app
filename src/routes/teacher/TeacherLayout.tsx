import { Link, Outlet, useMatch } from "react-router";
import { useTranslation } from "react-i18next";
import { classLabel } from "../../app/labels";
import { useMyClasses, useSignOut } from "../../app/session";
import { AppLogo } from "../../components/AppLogo";
import { AppShell, BottomTab, SideHeading, SideLink } from "../../components/AppShell";
import type { Session } from "../../data";

/** The sidebar's list of the teacher's classes; the open class shows its pages under it. */
function ClassLinks({ session }: { session: Session }) {
  const { t } = useTranslation();
  const classes = useMyClasses(session);
  const openClassId = useMatch("/teacher/class/:classId/*")?.params.classId;
  // Trying a unit is reached from the Units page, so it belongs under it.
  const inPreview = !!useMatch("/teacher/class/:classId/preview/*");
  return (
    <>
      <SideLink to="/teacher" end icon="🏫">
        {t("nav.classes")}
      </SideLink>
      {(classes.data ?? []).map((cl) => {
        const base = `/teacher/class/${cl.id}`;
        return (
          <div key={cl.id} className="side-group">
            <SideLink to={base} end sub icon="👥" active={openClassId === cl.id}>
              <bdi>{t("home.classLine", { cls: classLabel(t, cl) })}</bdi>
            </SideLink>
            {openClassId === cl.id && (
              <div className="side-subs">
                <SideLink to={base} end sub>
                  {t("classPage.students")}
                </SideLink>
                <SideLink to={`${base}/progress`} sub>
                  {t("classPage.progress")}
                </SideLink>
                <SideLink to={`${base}/units`} sub active={inPreview}>
                  {t("classPage.units")}
                </SideLink>
                <SideLink to={`${base}/games`} sub>
                  {t("classPage.games")}
                </SideLink>
              </div>
            )}
          </div>
        );
      })}
    </>
  );
}

/** The frame around every teacher and control-panel page: where to go, who is signed in, the way out. */
export default function TeacherLayout({ session }: { session: Session }) {
  const { t } = useTranslation();
  const signOut = useSignOut();
  const { status, schoolId, isAdmin, displayName } = session.profile;
  const canTeach = status === "approved" && !!schoolId;
  // A class is reached from its teacher, so its page belongs to the Teachers section.
  const inAdminClass = !!useMatch("/admin/classes/*");

  return (
    <AppShell
      brand={
        <Link to={canTeach ? "/teacher" : isAdmin ? "/admin" : "/"} className="brand">
          <AppLogo size={34} />
          <span>{t("appName")}</span>
        </Link>
      }
      nav={
        <>
          {canTeach && <ClassLinks session={session} />}
          {isAdmin && (
            <>
              <SideHeading>{t("nav.controlPanel")}</SideHeading>
              <SideLink to="/admin/teachers" icon="🧑‍🏫" active={inAdminClass}>
                {t("admin.teachers")}
              </SideLink>
              <SideLink to="/admin/schools" icon="🏛️">
                {t("admin.schools")}
              </SideLink>
            </>
          )}
        </>
      }
      tabs={
        <>
          {canTeach && (
            <BottomTab to="/teacher" icon="🏫">
              {t("nav.classes")}
            </BottomTab>
          )}
          {isAdmin && (
            <BottomTab to="/admin" icon="🛠️">
              {t("nav.controlPanel")}
            </BottomTab>
          )}
        </>
      }
      foot={
        <>
          <div className="side-who">
            <span className="avatar small" aria-hidden="true">
              {displayName.charAt(0)}
            </span>
            <span className="whoname">
              <b dir="auto">{displayName}</b>
              {session.school && (
                <small className="sub" dir="auto">
                  {session.school.name}
                </small>
              )}
            </span>
          </div>
          <button type="button" className="btn small" onClick={() => void signOut()}>
            {t("common.signOut")}
          </button>
        </>
      }
    >
      <Outlet />
    </AppShell>
  );
}
