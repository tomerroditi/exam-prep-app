import { useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { useAdminActions, useAllClasses, useSchools } from "../../app/session";
import { schoolLabel } from "../../app/labels";
import { DataError } from "../../data";
import SchoolRequests from "./SchoolRequests";

/** Schools teachers asked for, the schools on the sign-in screen's list, and the form that adds one. */
export default function AdminSchools() {
  const { t } = useTranslation();
  const schools = useSchools();
  const classes = useAllClasses();
  const { createSchool } = useAdminActions();
  const [name, setName] = useState("");
  const [city, setCity] = useState("");

  function addSchool(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    createSchool.mutate(
      { name: name.trim(), city: city.trim() },
      {
        onSuccess: () => {
          setName("");
          setCity("");
        },
      },
    );
  }

  return (
    <>
      <SchoolRequests />
      <div className="card">
        <h2>{t("admin.schools")}</h2>
        {schools.isPending ? (
          <p className="sub">{t("common.loading")}</p>
        ) : (
          (schools.data ?? []).map((s) => (
            <div key={s.id} className="row listrow">
              <b dir="auto">{schoolLabel(s)}</b>
              <span className="sub">{t("admin.classCount", { count: (classes.data ?? []).filter((cl) => cl.schoolId === s.id).length })}</span>
            </div>
          ))
        )}
      </div>
      <form className="card" onSubmit={addSchool}>
        <h2>{t("admin.addSchool")}</h2>
        <div className="row" style={{ justifyContent: "flex-start", gap: 12, alignItems: "flex-end" }}>
          <div className="field" style={{ marginBlockStart: 0 }}>
            <label htmlFor="schoolName">{t("admin.schoolName")}</label>
            <input id="schoolName" className="text" dir="auto" autoComplete="off" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="field" style={{ marginBlockStart: 0 }}>
            <label htmlFor="city">{t("admin.city")}</label>
            <input id="city" className="text" dir="auto" autoComplete="off" value={city} onChange={(e) => setCity(e.target.value)} />
          </div>
          <button type="submit" className="btn primary" disabled={createSchool.isPending || !name.trim()}>
            {t("admin.addSchool")}
          </button>
        </div>
        {createSchool.isError && (
          <div className="err" role="alert">
            {t(createSchool.error instanceof DataError && createSchool.error.code === "school_exists" ? "admin.errSchoolExists" : "common.error")}
          </div>
        )}
      </form>
    </>
  );
}
