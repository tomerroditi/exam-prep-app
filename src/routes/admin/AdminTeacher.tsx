import { Link, Navigate, useParams } from "react-router";
import { useTranslation } from "react-i18next";
import { classLabel, schoolLabel } from "../../app/labels";
import { useAllClasses, useSchoolRequests, useSchools, useTeachers } from "../../app/session";
import type { Session } from "../../data";
import TeacherActions from "./TeacherActions";

/** One teacher in the control panel: their account, and the classes they teach. */
export default function AdminTeacher({ session }: { session: Session }) {
  const { t } = useTranslation();
  const { teacherId = "" } = useParams();
  const teachers = useTeachers();
  const schools = useSchools();
  const classes = useAllClasses();
  const requests = useSchoolRequests();

  if (teachers.isPending) return <p className="sub">{t("common.loading")}</p>;
  const teacher = teachers.data?.find((p) => p.id === teacherId);
  // The address is user input: an id that is not a teacher goes back to the list.
  if (!teacher) return <Navigate to="/admin/teachers" replace />;
  const school = schools.data?.find((s) => s.id === teacher.schoolId);
  const request = requests.data?.find((r) => r.teacherId === teacherId && r.status === "pending");
  const mine = (classes.data ?? []).filter((cl) => cl.teacherId === teacher.id);

  return (
    <>
      <Link to="/admin/teachers" className="link">
        {t("admin.backToTeachers")}
      </Link>
      <div className="card">
        <div className="row" style={{ alignItems: "flex-start" }}>
          <div>
            <h2 dir="auto">{teacher.displayName}</h2>
            <div className="sub">
              <bdi dir="ltr">{teacher.email}</bdi>
            </div>
            <div className="sub" dir="auto">
              {school ? schoolLabel(school) : request ? t("admin.asksForSchool", { school: schoolLabel(request) }) : t("admin.noSchool")}
            </div>
            <div style={{ marginBlockStart: 6 }}>
              <span className={`pill ${teacher.status === "approved" ? "ok" : teacher.status === "rejected" ? "bad" : ""}`}>{t(`admin.status.${teacher.status ?? "pending"}`)}</span> {teacher.isAdmin && <span className="pill">{t("admin.isAdmin")}</span>}
            </div>
          </div>
          <TeacherActions session={session} teacher={teacher} />
        </div>
        {request && (
          <p className="sub">
            <Link to="/admin/schools">{t("admin.reviewSchoolRequest")}</Link>
          </p>
        )}
      </div>
      <div className="card">
        <h2>{t("admin.classes")}</h2>
        {classes.isPending ? (
          <p className="sub">{t("common.loading")}</p>
        ) : classes.isError ? (
          <div className="err" role="alert">
            {t("common.error")}
          </div>
        ) : mine.length ? (
          mine.map((cl) => (
            <div key={cl.id} className="row listrow">
              <div>
                <b>
                  <bdi>{t("home.classLine", { cls: classLabel(t, cl) })}</bdi>
                </b>
                <div className="sub">{t("teacher.students", { count: cl.studentCount })}</div>
              </div>
              <Link className="btn small" to={`/admin/classes/${cl.id}`}>
                {t("admin.openClass")}
              </Link>
            </div>
          ))
        ) : (
          <p className="sub">{t("admin.noClasses")}</p>
        )}
      </div>
    </>
  );
}
