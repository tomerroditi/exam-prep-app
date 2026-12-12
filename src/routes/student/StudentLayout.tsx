import { Link, NavLink, Outlet } from "react-router";
import { useTranslation } from "react-i18next";
import { classLabel } from "../../app/labels";
import { useSignOut } from "../../app/session";
import { useDialogs } from "../../components/ui";
import type { Session } from "../../data";
import { MuteButton } from "../../rewards/MuteButton";
import { RewardsProvider } from "../../rewards/RewardsProvider";

/** The frame around every student page: the way home, the album, sound, who is signed in, and the way out. */
export default function StudentLayout({ session }: { session: Session }) {
  const { t } = useTranslation();
  const signOut = useSignOut();
  const dialogs = useDialogs();
  const name = session.profile.displayName;
  return (
    <RewardsProvider allowed={session.classRoom?.soundOn !== false}>
      <header className="shellbar">
        <nav className="navlinks" aria-label={t("nav.main")}>
          <Link to="/" className="brand" aria-label={t("nav.home")}>
            <span aria-hidden="true">🏠</span> <span className="wide-only">{t("nav.home")}</span>
          </Link>
          <NavLink to="/stickers" className={({ isActive }) => `btn small icon ${isActive ? "sel" : ""}`} aria-label={t("nav.stickers")} title={t("nav.stickers")}>
            <span aria-hidden="true">🎖️</span> <span className="wide-only">{t("nav.stickers")}</span>
          </NavLink>
          <MuteButton />
        </nav>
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
    </RewardsProvider>
  );
}
