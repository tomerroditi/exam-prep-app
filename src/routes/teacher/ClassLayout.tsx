import { Link, NavLink, Navigate, Outlet, useOutletContext, useParams } from "react-router";
import { useTranslation } from "react-i18next";
import { classLabel } from "../../app/labels";
import { useMyClasses, useSetClassSound } from "../../app/session";
import type { ClassRoom, Session } from "../../data";

const tabClass = ({ isActive }: { isActive: boolean }) => `btn ${isActive ? "sel" : ""}`;

/** What the tabs of a class page get from the frame around them. */
export function useClassRoom(): ClassRoom {
  return useOutletContext<ClassRoom>();
}

/** A teacher's class page: the class's name, its Sound switch and its tabs. */
export default function ClassLayout({ session }: { session: Session }) {
  const { t } = useTranslation();
  const { classId = "" } = useParams();
  const classes = useMyClasses(session);
  const setSound = useSetClassSound(session);
  const classRoom = classes.data?.find((cl) => cl.id === classId);

  if (classes.isPending) return <p className="sub">{t("common.loading")}</p>;
  // The address is user input: a class that is not this teacher's goes back to the list.
  if (!classRoom) return <Navigate to="/teacher" replace />;

  return (
    <>
      <Link to="/teacher" className="link">
        {t("teacher.back")}
      </Link>
      <div className="row" style={{ marginBlock: "8px 12px" }}>
        <h1>
          <bdi>{t("home.classLine", { cls: classLabel(t, classRoom) })}</bdi>
        </h1>
        {/* Off: the students of this class get no sound, no vibration and no button to turn them on. */}
        <label className="check switch" title={t("classPage.soundHint")}>
          <input type="checkbox" checked={classRoom.soundOn} disabled={setSound.isPending} onChange={(e) => setSound.mutate({ classId: classRoom.id, soundOn: e.target.checked })} />
          {t("classPage.sound")}
        </label>
      </div>
      {setSound.isError && (
        <div className="err" role="alert">
          {t("common.error")}
        </div>
      )}
      <nav className="tabs start class-tabs" aria-label={t("classPage.tabs")}>
        <NavLink to="." end className={tabClass}>
          {t("classPage.students")}
        </NavLink>
        <NavLink to="progress" className={tabClass}>
          {t("classPage.progress")}
        </NavLink>
        <NavLink to="units" className={tabClass}>
          {t("classPage.units")}
        </NavLink>
        <NavLink to="games" className={tabClass}>
          {t("classPage.games")}
        </NavLink>
      </nav>
      <Outlet context={classRoom} />
    </>
  );
}
