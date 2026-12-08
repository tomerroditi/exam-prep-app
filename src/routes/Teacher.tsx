import { useState, type FormEvent } from "react";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { useCreateClass, useMyClasses, useSignOut } from "../app/session";
import type { Session } from "../data";

export function TeacherBar({ session }: { session: Session }) {
  const { t } = useTranslation();
  const signOut = useSignOut();
  return (
    <div className="topbar">
      <div className="who">
        <b dir="auto">{t("teacher.hello", { name: session.profile.displayName })}</b>
      </div>
      <button type="button" className="btn small" onClick={() => void signOut()}>
        {t("common.signOut")}
      </button>
    </div>
  );
}

export default function Teacher({ session }: { session: Session }) {
  const { t } = useTranslation();
  const classes = useMyClasses(session);
  const create = useCreateClass(session);
  const [name, setName] = useState("");

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    create.mutate(name, { onSuccess: () => setName("") });
  }

  return (
    <>
      <TeacherBar session={session} />
      <h1>{t("teacher.title")}</h1>
      <p className="sub">{t("teacher.howTo")}</p>
      <form className="card" onSubmit={submit}>
        <div className="field" style={{ marginBlockStart: 0 }}>
          <label htmlFor="className">{t("teacher.newClass")}</label>
          <input id="className" className="text" dir="auto" autoComplete="off" placeholder={t("teacher.newClassPlaceholder")} value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <button type="submit" className="btn primary" disabled={create.isPending || !name.trim()}>
          {t("teacher.create")}
        </button>
        {create.isError && (
          <div className="err" role="alert">
            {t("common.error")}
          </div>
        )}
      </form>
      {classes.isPending ? (
        <p className="sub">{t("common.loading")}</p>
      ) : classes.data?.length ? (
        classes.data.map((cl) => (
          <div key={cl.id} className="card">
            <div className="row">
              <h2 dir="auto">{cl.name}</h2>
              <div>
                <span className="sub">{t("teacher.code")}: </span>
                <span className="code">{cl.joinCode}</span>
              </div>
            </div>
            <div className="footer" style={{ justifyContent: "flex-start" }}>
              <Link className="btn" to={`/teacher/class/${cl.id}`} style={{ textDecoration: "none" }}>
                {t("teacher.open")}
              </Link>
            </div>
          </div>
        ))
      ) : (
        <p className="sub">{t("teacher.noClasses")}</p>
      )}
    </>
  );
}
