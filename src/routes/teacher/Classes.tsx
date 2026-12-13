import { useState, type FormEvent } from "react";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { classLabel } from "../../app/labels";
import { useCreateClass, useMyClasses, useStudentCount } from "../../app/session";
import { DataError, type Session } from "../../data";
import { teacherSetup } from "../../domain/teacherSetup";
import { unitIdsForGrade } from "../../units/registry";
import SetupGuide from "./SetupGuide";
import TeacherFeatures from "./TeacherFeatures";

const GRADES = Array.from({ length: 12 }, (_, i) => i + 1);
const CLASS_NUMBERS = Array.from({ length: 12 }, (_, i) => i + 1);

/** A teacher's first page: their classes, the form that adds one, and the getting-started checklist until a class has students. */
export default function Classes({ session }: { session: Session }) {
  const { t } = useTranslation();
  const classes = useMyClasses(session);
  const create = useCreateClass(session);
  const [grade, setGrade] = useState("4");
  const [classNumber, setClassNumber] = useState("1");
  const classList = classes.data ?? [];
  const students = useStudentCount(classList.map((cl) => cl.id));
  const { status = "approved", isAdmin = false } = session.profile;
  const setup = teacherSetup({ hasSchool: true, status, classCount: classList.length, studentCount: students.count });
  // Wait for the counts, so a set-up teacher never sees the checklist flash.
  const showSetup = classes.isSuccess && !students.isPending && !setup.complete;

  function submit(e: FormEvent) {
    e.preventDefault();
    // A new class starts with every unit written for its grade; the teacher changes that on the Units tab.
    create.mutate({ grade: Number(grade), classNumber: Number(classNumber), unitIds: unitIdsForGrade(Number(grade)) });
  }

  return (
    <>
      <h1>{t("teacher.title")}</h1>
      {session.school && (
        <p className="sub" dir="auto">
          {t("teacher.school", { school: session.school.name })}
        </p>
      )}
      {showSetup && (
        <SetupGuide
          setup={setup}
          actions={{
            students: classList[0] && (
              <Link className="btn primary" to={`/teacher/class/${classList[0].id}`}>
                {t("setup.toClass")}
              </Link>
            ),
          }}
        />
      )}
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
      {showSetup && <TeacherFeatures isAdmin={isAdmin} />}
    </>
  );
}
