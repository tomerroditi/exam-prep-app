import { useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { schoolLabel } from "../../app/labels";
import { useAdminActions, useSchoolRequests, useSchools, useTeachers } from "../../app/session";
import type { SchoolRequest } from "../../data";

/**
 * Schools teachers asked for. The admin adds one (correcting the name if needed), points the
 * request at a school already on the list, or declines it. Open requests come first.
 */
export default function SchoolRequests() {
  const { t } = useTranslation();
  const requests = useSchoolRequests();
  const teachers = useTeachers();

  if (requests.isPending) return null;
  if (requests.isError)
    return (
      <div className="card err" role="alert">
        {t("common.error")}
      </div>
    );
  const sorted = [...requests.data].sort((a, b) => Number(a.status === "rejected") - Number(b.status === "rejected"));
  const teacherName = (id: string) => teachers.data?.find((p) => p.id === id)?.displayName ?? "";

  return (
    <div className="card">
      <h2>{t("admin.schoolRequests")}</h2>
      {sorted.length ? sorted.map((r) => <RequestRow key={r.teacherId} request={r} teacherName={teacherName(r.teacherId)} />) : <p className="sub">{t("admin.noSchoolRequests")}</p>}
    </div>
  );
}

function RequestRow({ request, teacherName }: { request: SchoolRequest; teacherName: string }) {
  const { t } = useTranslation();
  const schools = useSchools();
  const { approveSchoolRequest, rejectSchoolRequest } = useAdminActions();
  const [name, setName] = useState(request.name);
  const [city, setCity] = useState(request.city);
  const [existing, setExisting] = useState("");
  const busy = approveSchoolRequest.isPending || rejectSchoolRequest.isPending;
  const id = `req-${request.teacherId}`;

  function add(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    approveSchoolRequest.mutate({ teacherId: request.teacherId, school: { name: name.trim(), city: city.trim() } });
  }

  return (
    <form className="listrow" onSubmit={add}>
      <div>
        <b dir="auto">{schoolLabel(request)}</b> {request.status === "rejected" && <span className="pill bad">{t("admin.requestDeclined")}</span>}
        <div className="sub" dir="auto">
          {t("admin.requestedBy", { name: teacherName })}
        </div>
      </div>
      <div className="row" style={{ justifyContent: "flex-start", gap: 12, alignItems: "flex-end" }}>
        <div className="field" style={{ marginBlockStart: 0 }}>
          <label htmlFor={`${id}-name`}>{t("admin.schoolName")}</label>
          <input id={`${id}-name`} className="text" dir="auto" autoComplete="off" maxLength={120} value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="field" style={{ marginBlockStart: 0 }}>
          <label htmlFor={`${id}-city`}>{t("admin.city")}</label>
          <input id={`${id}-city`} className="text" dir="auto" autoComplete="off" maxLength={80} value={city} onChange={(e) => setCity(e.target.value)} />
        </div>
        <button type="submit" className="btn primary small" disabled={busy || !name.trim()}>
          {t("admin.addSchool")}
        </button>
      </div>
      {!!schools.data?.length && (
        <div className="row" style={{ justifyContent: "flex-start", gap: 12, alignItems: "flex-end" }}>
          <div className="field" style={{ marginBlockStart: 0 }}>
            <label htmlFor={`${id}-existing`}>{t("admin.requestIsListed")}</label>
            <select id={`${id}-existing`} className="text" dir="auto" value={existing} onChange={(e) => setExisting(e.target.value)}>
              <option value="">{t("welcome.schoolPlaceholder")}</option>
              {schools.data.map((s) => (
                <option key={s.id} value={s.id}>
                  {schoolLabel(s)}
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            className="btn small"
            disabled={busy || !existing}
            onClick={() => approveSchoolRequest.mutate({ teacherId: request.teacherId, school: { schoolId: existing } })}
          >
            {t("admin.useListedSchool")}
          </button>
        </div>
      )}
      {request.status === "pending" && (
        <button type="button" className="btn small" disabled={busy} onClick={() => rejectSchoolRequest.mutate(request.teacherId)}>
          {t("admin.declineRequest")}
        </button>
      )}
      {(approveSchoolRequest.isError || rejectSchoolRequest.isError) && (
        <div className="err" role="alert">
          {t("common.error")}
        </div>
      )}
    </form>
  );
}
