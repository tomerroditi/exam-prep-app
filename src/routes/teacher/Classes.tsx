import { useState, type FormEvent } from "react";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { Balloon } from "../../art/Balloon";
import { BookTown } from "../../art/BookTown";
import { classLabel } from "../../app/labels";
import { useCreateClass, useMyClasses, useRoster, useStudentCount } from "../../app/session";
import { DataError, type ClassRoom, type Session } from "../../data";
import { teacherSetup } from "../../domain/teacherSetup";
import { unitIdsForGrade } from "../../units/registry";
import SetupGuide from "./SetupGuide";
import TeacherFeatures from "./TeacherFeatures";

/** The grades a teacher can add a class for: primary school. */
const GRADES = Array.from({ length: 6 }, (_, i) => i + 1);
const CLASS_NUMBERS = Array.from({ length: 12 }, (_, i) => i + 1);

/** One class as a hot-air balloon: its label, how many students it has, and the way in. */
function ClassBalloon({ classRoom, colour }: { classRoom: ClassRoom; colour: number }) {
  const { t } = useTranslation();
  const roster = useRoster(classRoom.id);
  const label = classLabel(t, classRoom);
  return (
    <Link to={`/teacher/class/${classRoom.id}`} className="flyer">
      <Balloon colour={colour}>
        <bdi>{label}</bdi>
      </Balloon>
      <span className="flyer-label">
        <b>
          <bdi>{t("home.classLine", { cls: label })}</bdi>
        </b>
        {roster.data && <small>{t("teacher.students", { count: roster.data.length })}</small>}
        <span className="flyer-go">{t("teacher.open")}</span>
      </span>
    </Link>
  );
}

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
      <div className="sky-title">
        <h1>{t("teacher.title")}</h1>
        {session.school && (
          <p className="sub" dir="auto">
            {t("teacher.school", { school: session.school.name })}
          </p>
        )}
      </div>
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
      {classes.isPending ? (
        <p className="sub">{t("common.loading")}</p>
      ) : classList.length ? (
        <div className="balloons classes">
          {classList.map((cl, i) => (
            <ClassBalloon key={cl.id} classRoom={cl} colour={i} />
          ))}
        </div>
      ) : (
        <p className="card sub">{t("teacher.noClasses")}</p>
      )}
      <form className="card class-form" onSubmit={submit}>
        <h2>{t("teacher.newClass")}</h2>
        <div className="class-form-row">
          <div className="field">
            <label htmlFor="grade">{t("teacher.grade")}</label>
            <select id="grade" className="text" value={grade} onChange={(e) => setGrade(e.target.value)}>
              {GRADES.map((g) => (
                <option key={g} value={g}>
                  {t(`grades.${g}`)}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="classNumber">{t("teacher.classNumber")}</label>
            <select id="classNumber" className="text" value={classNumber} onChange={(e) => setClassNumber(e.target.value)}>
              {CLASS_NUMBERS.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>
          <button type="submit" className="btn primary" disabled={create.isPending}>
            {t("teacher.create")}
          </button>
        </div>
        {create.isError && (
          <div className="err" role="alert">
            {t(create.error instanceof DataError && create.error.code === "class_taken" ? "teacher.errTaken" : "common.error")}
          </div>
        )}
      </form>
      {showSetup && <TeacherFeatures isAdmin={isAdmin} />}
      <BookTown />
    </>
  );
}
