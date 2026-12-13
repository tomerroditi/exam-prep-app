import { useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { useSetSession } from "../../app/session";
import { DataError, store } from "../../data";

/** A teacher whose school is not on the list asks an admin to add it: its name and city. */
export default function SchoolRequestForm({ onClose }: { onClose: () => void }) {
  const { t } = useTranslation();
  const setSession = useSetSession();
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setBusy(true);
    setError("");
    try {
      setSession(await store.requestNewSchool(name.trim(), city.trim()));
      onClose();
    } catch (err) {
      setError(t(err instanceof DataError && err.code === "school_exists" ? "onboarding.errSchoolListed" : "common.error"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="card" onSubmit={submit}>
      <h2>{t("onboarding.requestTitle")}</h2>
      <p className="sub">{t("onboarding.requestHint")}</p>
      <div className="field">
        <label htmlFor="newSchoolName">{t("admin.schoolName")}</label>
        <input id="newSchoolName" className="text" dir="auto" autoComplete="off" maxLength={120} value={name} onChange={(e) => setName(e.target.value)} />
      </div>
      <div className="field">
        <label htmlFor="newSchoolCity">{t("admin.city")}</label>
        <input id="newSchoolCity" className="text" dir="auto" autoComplete="off" maxLength={80} value={city} onChange={(e) => setCity(e.target.value)} />
      </div>
      <div className="err" role="alert">
        {error}
      </div>
      <div className="row" style={{ justifyContent: "flex-start", gap: 8 }}>
        <button type="submit" className="btn primary" disabled={busy || !name.trim()}>
          {t("onboarding.requestSubmit")}
        </button>
        <button type="button" className="btn" onClick={onClose}>
          {t("common.cancel")}
        </button>
      </div>
    </form>
  );
}
