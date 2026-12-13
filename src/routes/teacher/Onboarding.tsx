import { useState, type FormEvent } from "react";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { useRefreshSession, useSchools, useSetSession } from "../../app/session";
import { store, type Session } from "../../data";
import { teacherSetup } from "../../domain/teacherSetup";
import SetupGuide from "./SetupGuide";
import TeacherFeatures from "./TeacherFeatures";

/** Shown to a teacher until they have a school and an admin has approved the account: what to do now, what comes next, and what they will be able to do. */
export default function TeacherOnboarding({ session }: { session: Session }) {
  const { t } = useTranslation();
  const setSession = useSetSession();
  const refresh = useRefreshSession();
  const schools = useSchools();
  const [schoolId, setSchoolId] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const { status = "pending", schoolId: mySchool, displayName, isAdmin = false } = session.profile;
  const canChoose = !mySchool || status === "rejected";
  const setup = teacherSetup({ hasSchool: !!mySchool, status, classCount: 0, studentCount: 0 });
  const noSchools = schools.isSuccess && schools.data.length === 0;

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!schoolId) return;
    setBusy(true);
    try {
      setSession(await store.requestSchool(schoolId));
    } catch {
      setError(t("common.error"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <h1 dir="auto">{t("onboarding.title", { name: displayName })}</h1>
      {isAdmin && canChoose && <p className="sub">{t("setup.adminNoSchool")}</p>}
      {status === "rejected" && (
        <div className="card">
          <h2>{t("onboarding.rejectedTitle")}</h2>
          <p className="sub">{t("onboarding.rejectedBody")}</p>
        </div>
      )}
      {status === "pending" && mySchool && (
        <div className="card">
          <h2>⏳ {t("onboarding.pendingTitle")}</h2>
          <p className="sub" dir="auto">
            {t("onboarding.pendingBody", { school: session.school?.name ?? "" })}
          </p>
          <button type="button" className="btn primary" onClick={() => void refresh()}>
            {t("onboarding.checkAgain")}
          </button>
        </div>
      )}
      {canChoose && (
        <form className="card" onSubmit={submit}>
          <div className="field" style={{ marginBlockStart: 0 }}>
            <label htmlFor="school">{t("onboarding.chooseSchool")}</label>
            <select id="school" className="text" dir="auto" value={schoolId} onChange={(e) => setSchoolId(e.target.value)}>
              <option value="">{t("welcome.schoolPlaceholder")}</option>
              {(schools.data ?? []).map((s) => (
                <option key={s.id} value={s.id}>
                  {s.city ? `${s.name} · ${s.city}` : s.name}
                </option>
              ))}
            </select>
          </div>
          {noSchools && <p className="sub">{t("setup.noSchoolsYet")}</p>}
          {isAdmin ? (
            <p className="sub">
              {t("setup.schoolMissingAdmin")}{" "}
              <Link to="/admin/schools">{t("setup.addSchoolAdmin")}</Link>
            </p>
          ) : (
            <p className="sub">{t("onboarding.schoolMissing")}</p>
          )}
          <div className="err" role="alert">
            {error}
          </div>
          <button type="submit" className="btn primary" disabled={busy || !schoolId}>
            {t("onboarding.submit")}
          </button>
        </form>
      )}
      <SetupGuide setup={setup} />
      <TeacherFeatures isAdmin={isAdmin} />
    </>
  );
}
