import { Link, NavLink, Outlet } from "react-router";
import { useTranslation } from "react-i18next";
import { classLabel } from "../../app/labels";
import { useSignOut } from "../../app/session";
import { useDialogs } from "../../components/ui";
import type { Session } from "../../data";
import { RewardsProvider, useRewards } from "../../rewards/RewardsProvider";

/** The child's own mute button. It is not shown when the teacher has switched sound off for the class. */
function MuteButton() {
  const { t } = useTranslation();
  const { allowed, muted, toggleMute, cue } = useRewards();
  if (!allowed) return null;
  return (
    <button
      type="button"
      className="btn small icon"
      aria-pressed={!muted}
      aria-label={t(muted ? "nav.soundOff" : "nav.soundOn")}
      title={t(muted ? "nav.soundOff" : "nav.soundOn")}
      onClick={() => {
        toggleMute();
        // Turning sound on answers with a sound, so the child hears that it worked.
        if (muted) cue("tap");
      }}
    >
      <span aria-hidden="true">{muted ? "🔇" : "🔊"}</span>
    </button>
  );
}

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
