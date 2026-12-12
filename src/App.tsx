import { Link, Navigate, Route, Routes } from "react-router";
import { useTranslation } from "react-i18next";
import { useRegisterSW } from "virtual:pwa-register/react";
import { useSession } from "./app/session";
import { c } from "./content/nouns/strings";
import { store, type Session } from "./data";
import { locales, type Locale } from "./i18n";
import Admin from "./routes/Admin";
import Home from "./routes/Home";
import Learn from "./routes/Learn";
import Legal from "./routes/Legal";
import Play from "./routes/Play";
import Report from "./routes/Report";
import Teacher from "./routes/Teacher";
import TeacherClass from "./routes/TeacherClass";
import TeacherOnboarding from "./routes/TeacherOnboarding";
import Welcome from "./routes/Welcome";

function LocaleSwitch() {
  const { i18n } = useTranslation();
  return (
    <div className="footer">
      {(Object.keys(locales) as Locale[]).map((locale) => (
        <button key={locale} type="button" className="link" aria-pressed={i18n.language === locale} onClick={() => void i18n.changeLanguage(locale)}>
          {locales[locale].label}
        </button>
      ))}
    </div>
  );
}

function routesFor(session: Session | null) {
  if (!session) return <Route path="*" element={<Welcome />} />;
  if (session.profile.role === "teacher") {
    const { status, schoolId, isAdmin } = session.profile;
    const admin = isAdmin ? <Route path="/admin" element={<Admin session={session} />} /> : null;
    // Nothing but choosing a school is possible until an admin approves the account.
    if (status !== "approved" || !schoolId)
      return (
        <>
          {admin}
          <Route path="*" element={<TeacherOnboarding session={session} />} />
        </>
      );
    return (
      <>
        {admin}
        <Route path="/teacher" element={<Teacher session={session} />} />
        <Route path="/teacher/class/:classId" element={<TeacherClass session={session} />} />
        <Route path="*" element={<Navigate to="/teacher" replace />} />
      </>
    );
  }
  return (
    <>
      <Route path="/" element={<Home session={session} />} />
      <Route path="/learn" element={<Learn />} />
      <Route path="/play/:activityId/:level" element={<Play session={session} />} />
      <Route path="/report" element={<Report session={session} />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </>
  );
}

export default function App() {
  const { t } = useTranslation();
  const session = useSession();
  const {
    needRefresh: [needRefresh],
    updateServiceWorker,
  } = useRegisterSW();

  return (
    <div className="app">
      {needRefresh && (
        <div className="banner" role="status">
          {t("pwa.updateAvailable")}
          <button type="button" className="btn small" onClick={() => void updateServiceWorker(true)}>
            {t("pwa.reload")}
          </button>
        </div>
      )}
      {session.isPending ? <p className="sub">{t("common.loading")}</p> : (
        <Routes>
          {/* Open to everyone, before any session routing: Google sign-in links to both. */}
          <Route path="/privacy" element={<Legal doc="privacy" />} />
          <Route path="/terms" element={<Legal doc="terms" />} />
          {routesFor(session.data ?? null)}
        </Routes>
      )}
      <footer>
        <p className="demo-note">{c("unit.credit")}</p>
        {store.mode === "local" && <p className="demo-note">{t("demo")}</p>}
        <LocaleSwitch />
        <nav className="footer">
          <Link to="/privacy" className="link">
            {t("legal.privacyLink")}
          </Link>
          <Link to="/terms" className="link">
            {t("legal.termsLink")}
          </Link>
        </nav>
      </footer>
    </div>
  );
}
