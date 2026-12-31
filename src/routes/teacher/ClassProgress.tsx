import { Suspense, useMemo } from "react";
import { Link, useSearchParams } from "react-router";
import { useTranslation } from "react-i18next";
import { classLabel } from "../../app/labels";
import { useClassUnits, useRoster } from "../../app/session";
import { compareStudents } from "../../domain/testStudent";
import { UNITS } from "../../units/registry";
import { useClassRoom } from "./ClassLayout";

/** The Progress tab: one unit at a time, in that unit's own table. */
export default function ClassProgress() {
  const { t } = useTranslation();
  const classRoom = useClassRoom();
  const classUnits = useClassUnits(classRoom.id);
  const roster = useRoster(classRoom.id);
  const [params, setParams] = useSearchParams();

  const on = UNITS.filter((u) => classUnits.data?.some((cu) => cu.unitId === u.id));
  // The address is user input: a unit that is not on for this class falls back to the first one.
  const unit = on.find((u) => u.id === params.get("unit")) ?? on[0];
  const unlockAll = classUnits.data?.find((cu) => cu.unitId === unit?.id)?.unlockAll ?? false;
  const entries = useMemo(
    () =>
      [...(roster.data ?? [])]
        .sort((a, b) => compareStudents(a.student, b.student))
        .map((entry) => ({ student: entry.student, attempts: entry.attempts.filter((a) => a.unitId === unit?.id) })),
    [roster.data, unit?.id],
  );

  const loading = <p className="sub">{t("common.loading")}</p>;
  if (classUnits.isPending || roster.isPending) return loading;
  if (!unit)
    return (
      <p className="card sub">
        {t("classPage.noUnitsOn")}{" "}
        <Link to="../units" className="link">
          {t("classPage.toUnits")}
        </Link>
      </p>
    );

  return (
    <>
      {on.length > 1 && (
        <div className="field">
          <label htmlFor="unit">{t("classPage.pickUnit")}</label>
          <select id="unit" className="text" value={unit.id} onChange={(e) => setParams({ unit: e.target.value }, { preventScrollReset: true })}>
            {on.map((u) => (
              <option key={u.id} value={u.id} lang={u.contentLocale} dir={u.contentDir}>
                {u.title()}
              </option>
            ))}
          </select>
        </div>
      )}
      <div className="card">
        <h2 lang={unit.contentLocale} dir={unit.contentDir}>
          <span aria-hidden="true">{unit.icon}</span> {unit.title()}
        </h2>
        {entries.length ? (
          <Suspense fallback={loading}>
            <unit.ClassProgress roster={entries} className={classLabel(t, classRoom, unit.contentLocale)} unlockAll={unlockAll} />
          </Suspense>
        ) : (
          <p className="sub">{t("teacher.noStudents")}</p>
        )}
      </div>
    </>
  );
}
