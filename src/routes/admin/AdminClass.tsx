import { Link, Navigate, useParams } from "react-router";
import { useTranslation } from "react-i18next";
import { classLabel } from "../../app/labels";
import { useAllClasses, useClassStudentNames, useSchools, useTeachers } from "../../app/session";

/** One class in the control panel: whose it is and the names of its students. Names only. */
export default function AdminClass() {
  const { t } = useTranslation();
  const { classId = "" } = useParams();
  const classes = useAllClasses();
  const teachers = useTeachers();
  const schools = useSchools();
  const names = useClassStudentNames(classId);

  if (classes.isPending) return <p className="sub">{t("common.loading")}</p>;
  const cl = classes.data?.find((c) => c.id === classId);
  // The address is user input: an id that is not a class goes back to the list.
  if (!cl) return <Navigate to="/admin/teachers" replace />;
  const teacher = teachers.data?.find((p) => p.id === cl.teacherId);
  const school = schools.data?.find((s) => s.id === cl.schoolId);

  return (
    <>
      <Link to={`/admin/teachers/${cl.teacherId}`} className="link">
        {t("admin.backToTeacher")}
      </Link>
      <div className="card">
        <h2>
          <bdi>{t("home.classLine", { cls: classLabel(t, cl) })}</bdi>
        </h2>
        <div className="sub" dir="auto">
          {teacher && t("admin.taughtBy", { name: teacher.displayName })}
          {teacher && school && " · "}
          {school?.name}
        </div>
      </div>
      <div className="card">
        <h2>{t("teacher.students", { count: cl.studentCount })}</h2>
        <p className="sub">{t("admin.namesOnly")}</p>
        {names.isPending ? (
          <p className="sub">{t("common.loading")}</p>
        ) : names.isError ? (
          <div className="err" role="alert">
            {t("common.error")}
          </div>
        ) : names.data.length ? (
          <ol className="names">
            {names.data.map((s) => (
              <li key={s.id} dir="auto">
                {s.displayName}
              </li>
            ))}
          </ol>
        ) : (
          <p className="sub">{t("teacher.noStudents")}</p>
        )}
      </div>
    </>
  );
}
