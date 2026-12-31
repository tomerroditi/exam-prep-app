import { useTranslation } from "react-i18next";
import { useSignOut } from "../app/session";
import { BookTown } from "../art/BookTown";
import { AppLogo } from "../components/AppLogo";
import type { Session } from "../data";

/**
 * The first page of every visit for someone who is still signed in: the app's name, a button into
 * their own pages, and a way in for somebody else, which signs this person out. Signed out,
 * `Welcome` is the first page.
 */
export default function FrontPage({ session, onEnter }: { session: Session; onEnter: () => void }) {
  const { t } = useTranslation();
  const signOut = useSignOut();
  const { role, displayName } = session.profile;
  return (
    <div className="welcome front">
      <header className="authHead">
        <AppLogo size={96} />
        <h1>{t("appName")}</h1>
        <p className="sub">{t("welcome.tagline")}</p>
      </header>
      <button type="button" className="btn primary big" onClick={onEnter}>
        {t(role === "teacher" ? "front.enterTeacher" : "welcome.go")}
      </button>
      <p className="authSwitch">
        {t("front.signedInAs")} <b dir="auto">{displayName}</b>
        <br />
        <button type="button" className="link" onClick={() => void signOut()}>
          {t("front.someoneElse")}
        </button>
      </p>
      <BookTown />
    </div>
  );
}
