import { Mascot } from "../rewards/Mascot";
import { useState, type FormEvent } from "react";
import { useSearchParams } from "react-router";
import { useTranslation } from "react-i18next";
import { useAuthOptions, useSchoolClasses, useSchools, useSetSession } from "../app/session";
import { AppLogo } from "../components/AppLogo";
import Captcha from "../components/Captcha";
import { GoogleButton } from "../components/GoogleButton";
import { DataError, store } from "../data";

/** A captcha token for one sign-in attempt, when the backend asks for one. */
function useCaptcha() {
  const { t, i18n } = useTranslation();
  const [token, setToken] = useState<string | null>(null);
  const [round, setRound] = useState(0);
  const [failed, setFailed] = useState(false);
  const siteKey = store.captchaSiteKey;
  return {
    token: token ?? undefined,
    /** Nothing to wait for: no captcha configured, or a token is in hand. */
    ready: !siteKey || token !== null,
    error: failed ? t("common.captchaFailed") : "",
    /** A token works once; call after every attempt, successful or not. */
    renew() {
      setToken(null);
      setRound((r) => r + 1);
    },
    widget: siteKey ? (
      <Captcha
        key={round}
        siteKey={siteKey}
        language={i18n.language}
        onToken={(next) => {
          setToken(next);
          if (next) setFailed(false);
        }}
        onError={() => setFailed(true)}
      />
    ) : null,
  };
}

function errorKey(code: string, fallback: string) {
  return code === "captcha_failed" ? "common.captchaFailed" : fallback;
}

function StudentLogin() {
  const { t } = useTranslation();
  const setSession = useSetSession();
  const schools = useSchools();
  const [pickedSchool, setPickedSchool] = useState("");
  // One school on the list: nothing to choose.
  const schoolId = pickedSchool || (schools.data?.length === 1 ? schools.data[0].id : "");
  const classes = useSchoolClasses(schoolId);
  const [grade, setGrade] = useState("");
  const [classId, setClassId] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const captcha = useCaptcha();

  const grades = [...new Set((classes.data ?? []).map((cl) => cl.grade))];
  const inGrade = (classes.data ?? []).filter((cl) => String(cl.grade) === grade);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!schoolId || !classId) return setError(t("welcome.errPick"));
    if (!code.trim()) return setError(t("welcome.errCode"));
    setBusy(true);
    try {
      setSession(await store.signInStudent(classId, code, captcha.token));
    } catch (err) {
      const errCode = err instanceof DataError ? err.code : "unknown";
      setError(t(errCode === "bad_code" ? "welcome.errBadCode" : errCode === "too_many_attempts" ? "welcome.errTooMany" : errorKey(errCode, "common.error")));
    } finally {
      captcha.renew();
      setBusy(false);
    }
  }

  if (schools.isPending) return <p className="sub">{t("common.loading")}</p>;
  if (!schools.data?.length) return <p className="card sub">{t("welcome.noSchools")}</p>;

  return (
    <form className="card" onSubmit={submit} noValidate>
      <div className="field">
        <label htmlFor="school">{t("welcome.school")}</label>
        <select
          id="school"
          className="text"
          dir="auto"
          value={schoolId}
          onChange={(e) => {
            setPickedSchool(e.target.value);
            setGrade("");
            setClassId("");
            setError("");
          }}
        >
          <option value="">{t("welcome.schoolPlaceholder")}</option>
          {schools.data.map((s) => (
            <option key={s.id} value={s.id}>
              {s.city ? `${s.name} · ${s.city}` : s.name}
            </option>
          ))}
        </select>
      </div>
      {schoolId && classes.data && !classes.data.length && <p className="sub">{t("welcome.noClasses")}</p>}
      {grades.length > 0 && (
        <>
          <div className="field">
            <label htmlFor="grade">{t("welcome.grade")}</label>
            <select
              id="grade"
              className="text"
              value={grade}
              onChange={(e) => {
                setGrade(e.target.value);
                setClassId("");
              }}
            >
              <option value="">{t("welcome.gradePlaceholder")}</option>
              {grades.map((g) => (
                <option key={g} value={g}>
                  {t(`grades.${g}`)}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="classNumber">{t("welcome.classNumber")}</label>
            <select id="classNumber" className="text" value={classId} disabled={!grade} onChange={(e) => setClassId(e.target.value)}>
              <option value="">{t("welcome.classPlaceholder")}</option>
              {inGrade.map((cl) => (
                <option key={cl.id} value={cl.id}>
                  {t(`grades.${cl.grade}`)} {cl.classNumber}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="code">{t("welcome.code")}</label>
            {/* A personal code is Latin letters and digits even inside a Hebrew page. */}
            <input id="code" className="text" dir="ltr" autoComplete="off" autoCapitalize="characters" spellCheck={false} maxLength={12} placeholder={t("welcome.codePlaceholder")} value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} />
          </div>
        </>
      )}
      {captcha.widget}
      <div className="err" role="alert">
        {error || captcha.error}
      </div>
      <button type="submit" className="btn primary big" disabled={busy || !grades.length || !captcha.ready}>
        {t("welcome.go")}
      </button>
    </form>
  );
}

function TeacherAuth() {
  const { t } = useTranslation();
  const setSession = useSetSession();
  const options = useAuthOptions();
  // Sign in or sign up is in the address (`?mode=signup`), so Back returns to the other form.
  const [params, setParams] = useSearchParams();
  const mode: "in" | "up" = params.get("mode") === "signup" ? "up" : "in";
  const setMode = (next: "in" | "up") =>
    setParams((p) => {
      if (next === "up") p.set("mode", "signup");
      else p.delete("mode");
      return p;
    }, { preventScrollReset: true });
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const captcha = useCaptcha();

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!email.trim() || !password || (mode === "up" && !displayName.trim())) return setError(t("teacherAuth.errFields"));
    if (mode === "up" && password.length < 8) return setError(t("teacherAuth.errPassword"));
    setBusy(true);
    try {
      setSession(mode === "up" ? await store.signUpTeacher(email, password, displayName, captcha.token) : await store.signInTeacher(email, password, captcha.token));
    } catch (err) {
      const code = err instanceof DataError ? err.code : "unknown";
      setError(t(code === "email_taken" ? "teacherAuth.errTaken" : code === "bad_credentials" ? "teacherAuth.errBad" : code === "confirm_email" ? "teacherAuth.confirmEmail" : errorKey(code, "common.error")));
    } finally {
      captcha.renew();
      setBusy(false);
    }
  }

  return (
    <form className="card" onSubmit={submit} noValidate>
      <div className="authTitle">
        <h2>{t(mode === "in" ? "teacherAuth.signIn" : "teacherAuth.signUp")}</h2>
        <p>{t(mode === "in" ? "teacherAuth.signInSub" : "teacherAuth.signUpSub")}</p>
      </div>
      {options.data?.google && (
        <>
          <GoogleButton label={t("teacherAuth.google")} onClick={() => void store.signInWithGoogle().catch(() => setError(t("common.error")))} />
          <div className="divider">{t("teacherAuth.or")}</div>
        </>
      )}
      {mode === "up" && (
        <div className="field">
          <label htmlFor="displayName">{t("teacherAuth.displayName")}</label>
          <input id="displayName" className="text" dir="auto" autoComplete="name" value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
        </div>
      )}
      <div className="field">
        <label htmlFor="email">{t("teacherAuth.email")}</label>
        <input id="email" className="text" type="email" dir="ltr" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      </div>
      <div className="field">
        <label htmlFor="password">{t("teacherAuth.password")}</label>
        <input
          id="password"
          className="text"
          type="password"
          dir="ltr"
          autoComplete={mode === "up" ? "new-password" : "current-password"}
          aria-describedby={mode === "up" ? "passwordHint" : undefined}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {mode === "up" && (
          <p id="passwordHint" className="hint">
            {t("teacherAuth.passwordHint")}
          </p>
        )}
      </div>
      {captcha.widget}
      <div className="err" role="alert">
        {error || captcha.error}
      </div>
      <button type="submit" className="btn primary big" disabled={busy || !captcha.ready}>
        {t(mode === "in" ? "teacherAuth.submitIn" : "teacherAuth.submitUp")}
      </button>
      <p className="authSwitch">
        {t(mode === "in" ? "teacherAuth.noAccount" : "teacherAuth.haveAccount")}{" "}
        <button
          type="button"
          className="link"
          onClick={() => {
            setMode(mode === "in" ? "up" : "in");
            setError("");
          }}
        >
          {t(mode === "in" ? "teacherAuth.signUpLink" : "teacherAuth.signInLink")}
        </button>
      </p>
    </form>
  );
}

export default function Welcome() {
  const { t } = useTranslation();
  // Which form is open is in the address (`?as=teacher`), so Back and a reload keep it.
  const [params, setParams] = useSearchParams();
  const tab: "student" | "teacher" = params.get("as") === "teacher" ? "teacher" : "student";
  const setTab = (next: "student" | "teacher") => {
    if (next !== tab) setParams(next === "teacher" ? { as: "teacher" } : {}, { preventScrollReset: true });
  };
  return (
    <div className="welcome">
      <header className="authHead">
        {tab === "student" ? (
          <Mascot className="stack" mood="encouraging" size={88} say={t("mascot.welcome", { mascot: t("mascot.name") })} />
        ) : (
          <AppLogo />
        )}
        <h1>{t("appName")}</h1>
        <p className="sub">{t(tab === "student" ? "welcome.tagline" : "welcome.teacherTagline")}</p>
      </header>
      <div className="seg" role="tablist">
        <button type="button" role="tab" aria-selected={tab === "student"} onClick={() => setTab("student")}>
          {t("welcome.studentTab")}
        </button>
        <button type="button" role="tab" aria-selected={tab === "teacher"} onClick={() => setTab("teacher")}>
          {t("welcome.teacherTab")}
        </button>
      </div>
      {tab === "student" ? <StudentLogin /> : <TeacherAuth />}
    </div>
  );
}
