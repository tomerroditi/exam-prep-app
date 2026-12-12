import { Link, Outlet } from "react-router";
import { useTranslation } from "react-i18next";
import { classLabel } from "../../app/labels";
import { useSignOut } from "../../app/session";
import { useDialogs } from "../../components/ui";
import type { Session } from "../../data";

/** The frame around every student page: the way home, who is signed in, and the way out. */
export default function StudentLayout({ session }: { session: Session }) {
  const { t } = useTranslation();
  const signOut = useSignOut();
  const dialogs = useDialogs();
  const name = session.profile.displayName;
  return (
    <>
      <header className="shellbar">
        <Link to="/" className="brand" aria-label={t("nav.home")}>
          <span aria-hidden="true">🏠</span> <span className="wide-only">{t("nav.home")}</span>
        </Link>
        <div className="who">
          <span className="avatar small" aria-hidden="true">
            {name.charAt(0)}
          </span>
          <span className="whoname">
            <b dir="auto">{name}</b>
            {session.classRoom && (
              <small className="sub">
                <bdi>{t("home.classLine", { cls: classLabel(t, session.classRoom) })}</bdi>
              </small>
            )}
          </span>
          <button type="button" className="btn small" onClick={() => dialogs.confirm(t("home.notMeConfirm", { name }), () => void signOut())}>
            {t("nav.notMe")}
          </button>
        </div>
      </header>
      <Outlet />
      {dialogs.node}
    </>
  );
}
