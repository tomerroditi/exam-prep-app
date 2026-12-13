import { useState, type FormEvent } from "react";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { schoolLabel } from "../../app/labels";
import { useRefreshSession, useSchools, useSetSession } from "../../app/session";
import { store, type Session } from "../../data";
import { teacherSetup } from "../../domain/teacherSetup";
import SchoolRequestForm from "./SchoolRequestForm";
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
  const [asking, setAsking] = useState(false);
  const request = session.schoolRequest;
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
      {canChoose && request?.status === "pending" && (
        <div className="card">
          <h2>⏳ {t("onboarding.requestPendingTitle")}</h2>
          <p className="sub" dir="auto">
            {t("onboarding.requestPendingBody", { school: schoolLabel(request) })}
          </p>
          <button type="button" className="btn primary" onClick={() => void refresh()}>
            {t("onboarding.checkAgain")}
          </button>
        </div>
      )}
      {canChoose && request?.status === "rejected" && (
        <div className="card">
          <h2>{t("onboarding.requestRejectedTitle")}</h2>
          <p className="sub" dir="auto">
            {t("onboarding.requestRejectedBody", { school: schoolLabel(request) })}
          </p>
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
                  {schoolLabel(s)}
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
            !asking && (
              <p className="sub">
                {t("onboarding.schoolMissing")}{" "}
                <button type="button" className="btn small" onClick={() => setAsking(true)}>
                  {t("onboarding.askToAdd")}
                </button>
              </p>
            )
          )}
          <div className="err" role="alert">
            {error}
          </div>
          <button type="submit" className="btn primary" disabled={busy || !schoolId}>
            {t("onboarding.submit")}
          </button>
        </form>
      )}
      {canChoose && !isAdmin && asking && <SchoolRequestForm onClose={() => setAsking(false)} />}
      <SetupGuide setup={setup} />
      <TeacherFeatures isAdmin={isAdmin} />
    </>
  );
}
