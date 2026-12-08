import { useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { useSetSession } from "../app/session";
import { c } from "../content/nouns/strings";
import { DataError, store } from "../data";

function StudentJoin() {
  const { t } = useTranslation();
  const setSession = useSetSession();
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!code.trim()) return setError(t("welcome.errCode"));
    if (!name.trim()) return setError(t("welcome.errName"));
    setBusy(true);
    try {
      setSession(await store.joinClass(code, name));
    } catch (err) {
      setError(t(err instanceof DataError && err.code === "class_not_found" ? "welcome.errNotFound" : "common.error"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="card" onSubmit={submit} noValidate>
      <div className="field">
        <label htmlFor="code">{t("welcome.code")}</label>
        {/* A join code is Latin letters and digits even inside a Hebrew page. */}
        <input id="code" className="text" dir="ltr" autoComplete="off" autoCapitalize="characters" spellCheck={false} placeholder={t("welcome.codePlaceholder")} value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} />
      </div>
      <div className="field">
        <label htmlFor="name">{t("welcome.name")}</label>
        <input id="name" className="text" dir="auto" autoComplete="off" placeholder={t("welcome.namePlaceholder")} value={name} onChange={(e) => setName(e.target.value)} />
      </div>
      <div className="err" role="alert">
        {error}
      </div>
      <button type="submit" className="btn primary big" disabled={busy}>
        {t("welcome.go")}
      </button>
    </form>
  );
}

function TeacherAuth() {
  const { t } = useTranslation();
  const setSession = useSetSession();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!email.trim() || !password || (mode === "up" && !displayName.trim())) return setError(t("teacherAuth.errFields"));
    if (mode === "up" && password.length < 8) return setError(t("teacherAuth.errPassword"));
    setBusy(true);
    try {
      setSession(mode === "up" ? await store.signUpTeacher(email, password, displayName) : await store.signInTeacher(email, password));
    } catch (err) {
      const code = err instanceof DataError ? err.code : "unknown";
      setError(t(code === "email_taken" ? "teacherAuth.errTaken" : code === "bad_credentials" ? "teacherAuth.errBad" : code === "confirm_email" ? "teacherAuth.confirmEmail" : "common.error"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="card" onSubmit={submit} noValidate>
      <h2>{t(mode === "in" ? "teacherAuth.signIn" : "teacherAuth.signUp")}</h2>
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
        <input id="password" className="text" type="password" dir="ltr" autoComplete={mode === "up" ? "new-password" : "current-password"} value={password} onChange={(e) => setPassword(e.target.value)} />
      </div>
      <div className="err" role="alert">
        {error}
      </div>
      <button type="submit" className="btn primary big" disabled={busy}>
        {t(mode === "in" ? "teacherAuth.submitIn" : "teacherAuth.submitUp")}
      </button>
      <div className="footer">
        <button
          type="button"
          className="link"
          onClick={() => {
            setMode(mode === "in" ? "up" : "in");
            setError("");
          }}
        >
          {t(mode === "in" ? "teacherAuth.toSignUp" : "teacherAuth.toSignIn")}
        </button>
      </div>
    </form>
  );
}

export default function Welcome() {
  const { t } = useTranslation();
  const [tab, setTab] = useState<"student" | "teacher">("student");
  return (
    <div className="welcome">
      <div className="emo">🎈</div>
      <span className="tag">{c("unit.tag")}</span>
      <h1>{c("unit.title")}</h1>
      <p className="sub">{c("unit.tagline")}</p>
      <div className="tabs" role="tablist">
        <button type="button" role="tab" aria-selected={tab === "student"} className={`btn ${tab === "student" ? "sel" : ""}`} onClick={() => setTab("student")}>
          {t("welcome.studentTab")}
        </button>
        <button type="button" role="tab" aria-selected={tab === "teacher"} className={`btn ${tab === "teacher" ? "sel" : ""}`} onClick={() => setTab("teacher")}>
          {t("welcome.teacherTab")}
        </button>
      </div>
      {tab === "student" ? <StudentJoin /> : <TeacherAuth />}
    </div>
  );
}
