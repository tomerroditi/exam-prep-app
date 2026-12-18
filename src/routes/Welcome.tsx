import { Mascot } from "../rewards/Mascot";
import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { useSearchParams } from "react-router";
import { useTranslation } from "react-i18next";
import { useAuthOptions, useSchoolClasses, useSchools, useSetSession } from "../app/session";
import { schoolLabel } from "../app/labels";
import { AppLogo } from "../components/AppLogo";
import Captcha, { type CaptchaHandle, type CaptchaMode } from "../components/Captcha";
import { GoogleButton } from "../components/GoogleButton";
import { DataError, store } from "../data";
import type { CaptchaSource } from "../data/types";

/**
 * The captcha for one form. Sign-up shows the box; sign-in keeps it hidden and runs the check
 * only on submit (the box appears only if Cloudflare needs a tick). Either way the submit button
 * never waits on it: the store asks for a token when its call needs one.
 */
function useCaptcha(mode: CaptchaMode) {
  const { i18n } = useTranslation();
  const handle = useRef<CaptchaHandle>(null);
  const siteKey = store.captchaSiteKey;
  const source: CaptchaSource = async () => {
    if (!siteKey) return undefined;
    if (!handle.current) throw new Error("captcha not mounted");
    return handle.current.getToken();
  };
  return {
    source,
    widget: siteKey ? <Captcha key={mode} ref={handle} siteKey={siteKey} mode={mode} language={i18n.language} /> : null,
  };
}

/** The form's main button. It keeps its colour while busy, so it does not flash pale on every press. */
function SubmitButton({ busy, children }: { busy: boolean; children: ReactNode }) {
  const { t } = useTranslation();
  return (
    <button type="submit" className="btn primary big" aria-busy={busy}>
      {busy ? t("common.loading") : children}
    </button>
  );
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
  const captcha = useCaptcha("onDemand");

  const grades = [...new Set((classes.data ?? []).map((cl) => cl.grade))];
  const inGrade = (classes.data ?? []).filter((cl) => String(cl.grade) === grade);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (!schoolId || !classId) return setError(t("welcome.errPick"));
    if (!code.trim()) return setError(t("welcome.errCode"));
    setBusy(true);
    setError("");
    try {
      setSession(await store.signInStudent(classId, code, captcha.source));
    } catch (err) {
      const errCode = err instanceof DataError ? err.code : "unknown";
      setError(t(errCode === "bad_code" ? "welcome.errBadCode" : errCode === "too_many_attempts" ? "welcome.errTooMany" : errorKey(errCode, "common.error")));
    } finally {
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
              {schoolLabel(s)}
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
        {error}
      </div>
      <SubmitButton busy={busy}>{t("welcome.go")}</SubmitButton>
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
  /** Good news that still needs the teacher to act, such as confirming their email. */
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  // Only creating an account shows the captcha box.
  const captcha = useCaptcha(mode === "up" ? "visible" : "onDemand");

  function switchMode() {
    setMode(mode === "in" ? "up" : "in");
    setPassword("");
    setError("");
    setNotice("");
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    setNotice("");
    if (!email.trim() || !password || (mode === "up" && !displayName.trim())) return setError(t("teacherAuth.errFields"));
    if (mode === "up" && password.length < 8) return setError(t("teacherAuth.errPassword"));
    setBusy(true);
    setError("");
    try {
      setSession(mode === "up" ? await store.signUpTeacher(email, password, displayName, captcha.source) : await store.signInTeacher(email, password, captcha.source));
    } catch (err) {
      const code = err instanceof DataError ? err.code : "unknown";
      if (code === "confirm_email") {
        // The account exists; the next step is the emailed link, then signing in here.
        setMode("in");
        setPassword("");
        setNotice(t("teacherAuth.confirmEmail"));
      } else {
        setError(
          t(
            code === "email_taken"
              ? "teacherAuth.errTaken"
              : code === "bad_credentials"
                ? "teacherAuth.errBad"
                : code === "weak_password"
                  ? "teacherAuth.errPassword"
                  : code === "too_many_attempts"
                    ? "teacherAuth.errTooMany"
                    : errorKey(code, "common.error"),
          ),
        );
      }
    } finally {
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
      <p className="notice" role="status">
        {notice}
      </p>
      <div className="err" role="alert">
        {error}
      </div>
      <SubmitButton busy={busy}>{t(mode === "in" ? "teacherAuth.submitIn" : "teacherAuth.submitUp")}</SubmitButton>
      <p className="authSwitch">
        {t(mode === "in" ? "teacherAuth.noAccount" : "teacherAuth.haveAccount")}{" "}
        <button type="button" className="link" disabled={busy} onClick={switchMode}>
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
          <AppLogo size={72} />
        )}
        <h1>{t("appName")}</h1>
        <p className="sub">{t(tab === "student" ? "welcome.tagline" : "welcome.teacherTagline")}</p>
      </header>
      <div className="seg" role="tablist">
        <button type="button" role="tab" id="tab-student" aria-controls="welcome-panel" aria-selected={tab === "student"} onClick={() => setTab("student")}>
          {t("welcome.studentTab")}
        </button>
        <button type="button" role="tab" id="tab-teacher" aria-controls="welcome-panel" aria-selected={tab === "teacher"} onClick={() => setTab("teacher")}>
          {t("welcome.teacherTab")}
        </button>
      </div>
      <div id="welcome-panel" role="tabpanel" aria-labelledby={`tab-${tab}`}>
        {tab === "student" ? <StudentLogin /> : <TeacherAuth />}
      </div>
    </div>
  );
}
