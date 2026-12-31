import { useState } from "react";
import { Link, Navigate, Route, Routes, ScrollRestoration } from "react-router";
import { useTranslation } from "react-i18next";
import { useSession } from "./app/session";
import UpdateBanner from "./components/UpdateBanner";
import { store, type Session } from "./data";
import { locales, type Locale } from "./i18n";
import AdminClass from "./routes/admin/AdminClass";
import AdminLayout from "./routes/admin/AdminLayout";
import AdminSchools from "./routes/admin/AdminSchools";
import AdminTeacher from "./routes/admin/AdminTeacher";
import AdminTeachers from "./routes/admin/AdminTeachers";
import Legal from "./routes/Legal";
import StudentHome from "./routes/student/StudentHome";
import StudentLayout from "./routes/student/StudentLayout";
import Stickers from "./routes/student/Stickers";
import UnitRoute from "./routes/student/UnitRoute";
import ClassGames from "./routes/teacher/ClassGames";
import ClassLayout from "./routes/teacher/ClassLayout";
import ClassProgress from "./routes/teacher/ClassProgress";
import ClassStudents from "./routes/teacher/ClassStudents";
import ClassUnits from "./routes/teacher/ClassUnits";
import Classes from "./routes/teacher/Classes";
import Onboarding from "./routes/teacher/Onboarding";
import TeacherLayout from "./routes/teacher/TeacherLayout";
import UnitPreview from "./routes/teacher/UnitPreview";
import FrontPage from "./routes/FrontPage";
import Welcome from "./routes/Welcome";

/**
 * Whether this visit starts on the front page: the app was opened at its address, or at the
 * teacher's home. A reload deeper in the app stays there, and so does the return from Google or
 * an emailed link (its answer is in the address), where the person has just signed in.
 */
const startsAtFront = ["/", "/teacher"].includes(window.location.pathname) && !/[?&#](code|access_token)=/.test(window.location.href);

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

/** The control panel. Only an admin's routes include it. */
function adminRoutes(session: Session) {
  return (
    <Route path="/admin" element={<AdminLayout />}>
      <Route index element={<Navigate to="teachers" replace />} />
      <Route path="teachers" element={<AdminTeachers session={session} />} />
      <Route path="teachers/:teacherId" element={<AdminTeacher session={session} />} />
      <Route path="classes/:classId" element={<AdminClass />} />
      <Route path="schools" element={<AdminSchools />} />
    </Route>
  );
}

// Two surfaces, each a set of pages inside its own frame: students and teachers. Which one a
// person gets is decided by the session alone (.claude/rules/accounts-and-login.md).
function routesFor(session: Session | null) {
  if (!session) return <Route path="*" element={<Welcome />} />;
  if (session.profile.role === "teacher") {
    const { status, schoolId, isAdmin } = session.profile;
    // Nothing but choosing a school is possible until an admin approves the account.
    const canTeach = status === "approved" && !!schoolId;
    return (
      <Route element={<TeacherLayout session={session} />}>
        {isAdmin && adminRoutes(session)}
        {canTeach ? (
          <>
            <Route path="/teacher" element={<Classes session={session} />} />
            <Route path="/teacher/class/:classId" element={<ClassLayout session={session} />}>
              <Route index element={<ClassStudents session={session} />} />
              <Route path="progress" element={<ClassProgress />} />
              <Route path="units" element={<ClassUnits />} />
              <Route path="games" element={<ClassGames />} />
            </Route>
            <Route path="/teacher/class/:classId/preview/:unitId/*" element={<UnitPreview session={session} />} />
            <Route path="*" element={<Navigate to="/teacher" replace />} />
          </>
        ) : (
          <Route path="*" element={<Onboarding session={session} />} />
        )}
      </Route>
    );
  }
  return (
    <Route element={<StudentLayout session={session} />}>
      <Route path="/" element={<StudentHome session={session} />} />
      <Route path="/subject/:subjectId" element={<StudentHome session={session} />} />
      <Route path="/unit/:unitId/*" element={<UnitRoute session={session} />} />
      <Route path="/stickers" element={<Stickers session={session} />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Route>
  );
}

export default function App() {
  const { t } = useTranslation();
  const session = useSession();
  const [entered, setEntered] = useState(!startsAtFront);
  // Signed out, `Welcome` is the first page, and signing in there goes straight in.
  if (session.data === null && !entered) setEntered(true);
  const atFront = !!session.data && !entered;
  // Teachers work with tables; children get the narrow column the activities were drawn for.
  const wide = !atFront && session.data?.profile.role === "teacher";

  return (
    <div className={`app ${wide ? "wide" : ""}`}>
      <UpdateBanner />
      {session.isPending ? <p className="sub">{t("common.loading")}</p> : (
        <Routes>
          {/* Open to everyone, before any session routing: Google sign-in links to both. */}
          <Route path="/privacy" element={<Legal doc="privacy" />} />
          <Route path="/terms" element={<Legal doc="terms" />} />
          {session.data && !entered ? (
            <Route path="*" element={<FrontPage session={session.data} onEnter={() => setEntered(true)} />} />
          ) : (
            routesFor(session.data ?? null)
          )}
        </Routes>
      )}
      {/* A new page starts at the top; Back and Forward return to where the page was scrolled. */}
      <ScrollRestoration />
      <footer>
        <p className="demo-note">{t("credit")}</p>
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
        {/* Which build this device runs: what to read out when reporting a problem. */}
        <p className="demo-note" dir="ltr">{t("pwa.build", { build: `\u2068${__APP_BUILD__}\u2069` })}</p>
      </footer>
    </div>
  );
}
