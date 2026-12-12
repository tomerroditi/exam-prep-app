import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { useAllClasses, useSchools, useTeachers } from "../../app/session";
import type { Profile, Session } from "../../data";
import TeacherActions from "./TeacherActions";

/** User management: teachers waiting for approval, then every teacher with their school and classes. */
export default function AdminTeachers({ session }: { session: Session }) {
  const { t } = useTranslation();
  const teachers = useTeachers();
  const schools = useSchools();
  const classes = useAllClasses();

  const schoolName = (id?: string | null) => schools.data?.find((s) => s.id === id)?.name ?? t("admin.noSchool");
  const classCount = (teacherId: string) => (classes.data ?? []).filter((cl) => cl.teacherId === teacherId).length;
  const pending = (teachers.data ?? []).filter((p) => p.status === "pending");
  const others = (teachers.data ?? []).filter((p) => p.status !== "pending");

  const row = (p: Profile) => (
    <div key={p.id} className="row listrow">
      <div>
        <Link to={`/admin/teachers/${p.id}`} className="name" dir="auto">
          {p.displayName}
        </Link>{" "}
        {p.isAdmin && <span className="pill">{t("admin.isAdmin")}</span>} {p.status !== "pending" && <span className={`pill ${p.status === "approved" ? "ok" : "bad"}`}>{t(`admin.status.${p.status ?? "pending"}`)}</span>}
        <div className="sub">
          <bdi dir="ltr">{p.email}</bdi>
        </div>
        <div className="sub" dir="auto">
          {schoolName(p.schoolId)} · {t("admin.classCount", { count: classCount(p.id) })}
        </div>
      </div>
      <TeacherActions session={session} teacher={p} />
    </div>
  );

  if (teachers.isPending) return <p className="sub">{t("common.loading")}</p>;
  if (teachers.isError)
    return (
      <div className="err" role="alert">
        {t("common.error")}
      </div>
    );

  return (
    <>
      <div className="card">
        <h2>{t("admin.pending")}</h2>
        {pending.length ? pending.map(row) : <p className="sub">{t("admin.noPending")}</p>}
      </div>
      <div className="card">
        <h2>{t("admin.allTeachers")}</h2>
        {others.length ? others.map(row) : <p className="sub">{t("admin.noTeachers")}</p>}
      </div>
    </>
  );
}
