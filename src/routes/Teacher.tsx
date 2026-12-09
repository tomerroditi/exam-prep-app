import { useState, type FormEvent } from "react";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { classLabel } from "../app/labels";
import { useCreateClass, useMyClasses, useSignOut } from "../app/session";
import { DataError, type Session } from "../data";

const GRADES = Array.from({ length: 12 }, (_, i) => i + 1);
const CLASS_NUMBERS = Array.from({ length: 12 }, (_, i) => i + 1);

export function TeacherBar({ session }: { session: Session }) {
  const { t } = useTranslation();
  const signOut = useSignOut();
  return (
    <div className="topbar">
      <div className="who">
        <b dir="auto">{t("teacher.hello", { name: session.profile.displayName })}</b>
      </div>
      <div className="actions">
        {session.profile.isAdmin && (
          <Link className="btn small" to="/admin" style={{ textDecoration: "none" }}>
            {t("teacher.admin")}
          </Link>
        )}
        <button type="button" className="btn small" onClick={() => void signOut()}>
          {t("common.signOut")}
        </button>
      </div>
    </div>
  );
}

export default function Teacher({ session }: { session: Session }) {
  const { t } = useTranslation();
  const classes = useMyClasses(session);
  const create = useCreateClass(session);
  const [grade, setGrade] = useState("4");
  const [classNumber, setClassNumber] = useState("1");

  function submit(e: FormEvent) {
    e.preventDefault();
    create.mutate({ grade: Number(grade), classNumber: Number(classNumber) });
  }

  return (
    <>
      <TeacherBar session={session} />
      <h1>{t("teacher.title")}</h1>
      {session.school && (
        <p className="sub" dir="auto">
          {t("teacher.school", { school: session.school.name })}
        </p>
      )}
      <p className="sub">{t("teacher.howTo")}</p>
      <form className="card" onSubmit={submit}>
        <h2>{t("teacher.newClass")}</h2>
        <div className="row" style={{ justifyContent: "flex-start", gap: 12 }}>
          <div className="field" style={{ marginBlockStart: 0 }}>
            <label htmlFor="grade">{t("teacher.grade")}</label>
            <select id="grade" className="text" value={grade} onChange={(e) => setGrade(e.target.value)}>
              {GRADES.map((g) => (
                <option key={g} value={g}>
                  {t(`grades.${g}`)}
                </option>
              ))}
            </select>
          </div>
          <div className="field" style={{ marginBlockStart: 0 }}>
            <label htmlFor="classNumber">{t("teacher.classNumber")}</label>
            <select id="classNumber" className="text" value={classNumber} onChange={(e) => setClassNumber(e.target.value)}>
              {CLASS_NUMBERS.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>
        </div>
        <button type="submit" className="btn primary" disabled={create.isPending} style={{ marginBlockStart: 12 }}>
          {t("teacher.create")}
        </button>
        {create.isError && (
          <div className="err" role="alert">
            {t(create.error instanceof DataError && create.error.code === "class_taken" ? "teacher.errTaken" : "common.error")}
          </div>
        )}
      </form>
      {classes.isPending ? (
        <p className="sub">{t("common.loading")}</p>
      ) : classes.data?.length ? (
        classes.data.map((cl) => (
          <div key={cl.id} className="card">
            <div className="row">
              <h2>
                <bdi>{t("home.classLine", { cls: classLabel(t, cl) })}</bdi>
              </h2>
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
