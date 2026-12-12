import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { useClassUnitActions, useClassUnits } from "../../app/session";
import { Content } from "../../components/ui";
import { orderForGrade } from "../../domain/catalogue";
import { SUBJECTS, unitsOfSubject } from "../../units/registry";
import { useClassRoom } from "./ClassLayout";

/** The Units tab: which units this class sees, and each unit's unlock-all switch. */
export default function ClassUnits() {
  const { t } = useTranslation();
  const classRoom = useClassRoom();
  const classUnits = useClassUnits(classRoom.id);
  const actions = useClassUnitActions(classRoom.id);
  const busy = actions.setOn.isPending || actions.setUnlockAll.isPending;

  if (classUnits.isPending) return <p className="sub">{t("common.loading")}</p>;

  return (
    <>
      <p className="sub">{t("classPage.unitsIntro")}</p>
      {(classUnits.isError || actions.setOn.isError || actions.setUnlockAll.isError) && (
        <div className="err" role="alert">
          {t("common.error")}
        </div>
      )}
      {SUBJECTS.map((subject) => (
        <section key={subject.id}>
          <h2>
            <span aria-hidden="true">{subject.icon}</span> {t(`subjects.${subject.id}`)}
          </h2>
          {orderForGrade(unitsOfSubject(subject.id), classRoom.grade).map((unit) => {
            const row = classUnits.data?.find((cu) => cu.unitId === unit.id);
            return (
              <div key={unit.id} className="card">
                <div className="row" style={{ alignItems: "flex-start" }}>
                  <Content locale={unit.contentLocale} dir={unit.contentDir}>
                    <h3>
                      <span aria-hidden="true">{unit.icon}</span> {unit.title()}
                    </h3>
                    <div className="sub">{unit.subtitle()}</div>
                  </Content>
                  <span className={`pill ${unit.grade === classRoom.grade ? "ok" : ""}`}>{t("classPage.forGrade", { grade: t(`grades.${unit.grade}`) })}</span>
                </div>
                <div className="row" style={{ justifyContent: "flex-start", flexWrap: "wrap" }}>
                  <label className="check">
                    <input type="checkbox" checked={!!row} disabled={busy} onChange={(e) => actions.setOn.mutate({ unitId: unit.id, on: e.target.checked })} />
                    {t("classPage.unitOn")}
                  </label>
                  <Link to={`/teacher/class/${classRoom.id}/preview/${unit.id}`} className="btn small">
                    {t("classPage.previewUnit")}
                  </Link>
                </div>
                {row && (
                  <label className="check">
                    <input type="checkbox" checked={row.unlockAll} disabled={busy} onChange={(e) => actions.setUnlockAll.mutate({ unitId: unit.id, unlockAll: e.target.checked })} />
                    {t("teacher.unlockAll")}
                  </label>
                )}
              </div>
            );
          })}
        </section>
      ))}
    </>
  );
}
