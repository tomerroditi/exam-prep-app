import { useState, type FormEvent } from "react";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { useAdminActions, useSchools, useTeachers } from "../app/session";
import { DataError, type Profile, type Session } from "../data";
import { TeacherBar } from "./Teacher";

export default function Admin({ session }: { session: Session }) {
  const { t } = useTranslation();
  const teachers = useTeachers();
  const schools = useSchools();
  const actions = useAdminActions();
  const [name, setName] = useState("");
  const [city, setCity] = useState("");

  const schoolName = (id?: string | null) => schools.data?.find((s) => s.id === id)?.name ?? t("admin.noSchool");
  const pending = (teachers.data ?? []).filter((p) => p.status === "pending");
  const failed = actions.setStatus.isError || actions.setAdmin.isError;

  function addSchool(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    actions.createSchool.mutate(
      { name: name.trim(), city: city.trim() },
      {
        onSuccess: () => {
          setName("");
          setCity("");
        },
      },
    );
  }

  const who = (p: Profile) => (
    <div>
      <b dir="auto">{p.displayName}</b> {p.isAdmin && <span className="pill">{t("admin.isAdmin")}</span>}
      <div className="sub" dir="ltr" style={{ textAlign: "start" }}>
        {p.email}
      </div>
      <div className="sub" dir="auto">
        {schoolName(p.schoolId)}
      </div>
    </div>
  );

  return (
    <>
      <TeacherBar session={session} />
      <Link to="/teacher" className="link">
        {t("admin.back")}
      </Link>
      <h1>{t("admin.title")}</h1>
      {failed && (
        <div className="err" role="alert">
          {t("common.error")}
        </div>
      )}

      <div className="card">
        <h2>{t("admin.pending")}</h2>
        {teachers.isPending ? (
          <p className="sub">{t("common.loading")}</p>
        ) : pending.length ? (
          pending.map((p) => (
            <div key={p.id} className="row" style={{ marginBlock: 10 }}>
              {who(p)}
              <div className="actions">
                <button type="button" className="btn primary small" disabled={actions.setStatus.isPending} onClick={() => actions.setStatus.mutate({ teacherId: p.id, status: "approved" })}>
                  {t("admin.approve")}
                </button>
                <button type="button" className="btn small" disabled={actions.setStatus.isPending} onClick={() => actions.setStatus.mutate({ teacherId: p.id, status: "rejected" })}>
                  {t("admin.reject")}
                </button>
              </div>
            </div>
          ))
        ) : (
          <p className="sub">{t("admin.noPending")}</p>
        )}
      </div>

      <div className="card">
        <h2>{t("admin.allTeachers")}</h2>
        {(teachers.data ?? [])
          .filter((p) => p.status !== "pending")
          .map((p) => (
            <div key={p.id} className="row" style={{ marginBlock: 10 }}>
              {who(p)}
              <div className="actions" style={{ alignItems: "center" }}>
                <span className={`pill ${p.status === "approved" ? "ok" : "bad"}`}>{t(`admin.status.${p.status ?? "pending"}`)}</span>
                {p.id !== session.profile.id && (
                  <>
                    <button type="button" className="btn small" disabled={actions.setStatus.isPending} onClick={() => actions.setStatus.mutate({ teacherId: p.id, status: p.status === "approved" ? "rejected" : "approved" })}>
                      {t(p.status === "approved" ? "admin.reject" : "admin.approve")}
                    </button>
                    <button type="button" className="btn small" disabled={actions.setAdmin.isPending} onClick={() => actions.setAdmin.mutate({ teacherId: p.id, isAdmin: !p.isAdmin })}>
                      {t(p.isAdmin ? "admin.removeAdmin" : "admin.makeAdmin")}
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
      </div>

      <div className="card">
        <h2>{t("admin.schools")}</h2>
        <ul>
          {(schools.data ?? []).map((s) => (
            <li key={s.id} dir="auto">
              {s.city ? `${s.name} · ${s.city}` : s.name}
            </li>
          ))}
        </ul>
        <form onSubmit={addSchool}>
          <div className="row" style={{ justifyContent: "flex-start", gap: 12, alignItems: "flex-end" }}>
            <div className="field" style={{ marginBlockStart: 0 }}>
              <label htmlFor="schoolName">{t("admin.schoolName")}</label>
              <input id="schoolName" className="text" dir="auto" autoComplete="off" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="field" style={{ marginBlockStart: 0 }}>
              <label htmlFor="city">{t("admin.city")}</label>
              <input id="city" className="text" dir="auto" autoComplete="off" value={city} onChange={(e) => setCity(e.target.value)} />
            </div>
            <button type="submit" className="btn primary" disabled={actions.createSchool.isPending || !name.trim()}>
              {t("admin.addSchool")}
            </button>
          </div>
          {actions.createSchool.isError && (
            <div className="err" role="alert">
              {t(actions.createSchool.error instanceof DataError && actions.createSchool.error.code === "school_exists" ? "admin.errSchoolExists" : "common.error")}
            </div>
          )}
        </form>
      </div>
    </>
  );
}
