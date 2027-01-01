import { Link, useSearchParams } from "react-router";
import { useTranslation } from "react-i18next";
import { UnitArt } from "../../art/UnitArt";
import { useClassUnitActions, useClassUnits } from "../../app/session";
import { Content } from "../../components/ui";
import { orderForGrade } from "../../domain/catalogue";
import { RewardsProvider, useRewards } from "../../rewards/RewardsProvider";
import { SUBJECTS, unitsOfSubject, type SubjectDef, type UnitDef } from "../../units/registry";
import type { Shortcut } from "../../units/types";
import { useClassRoom } from "./ClassLayout";

/**
 * The Units tab, as folders: a folder for each subject, in it a folder for each unit, and in that
 * the unit's switches and a way straight into each floor, game or exam. What is open stays in the
 * address (`?folder=`, `?unit=`), so Back, and coming back from a preview, lead to the same place.
 */
export default function ClassUnits() {
  const { t } = useTranslation();
  const classRoom = useClassRoom();
  const classUnits = useClassUnits(classRoom.id);
  const actions = useClassUnitActions(classRoom.id);
  const [params, setParams] = useSearchParams();

  if (classUnits.isPending) return <p className="sub">{t("common.loading")}</p>;

  const isOn = (unit: UnitDef) => classUnits.data?.some((cu) => cu.unitId === unit.id) ?? false;
  // The address is user input: a folder that does not exist shows all the folders.
  const subject = SUBJECTS.find((s) => s.id === params.get("folder"));
  const units = subject ? orderForGrade(unitsOfSubject(subject.id), classRoom.grade) : [];
  // A folder with one unit opens it at once.
  const openUnit = params.get("unit") ?? (units.length === 1 ? units[0].id : "");

  return (
    <>
      <p className="sub">
        {t("classPage.unitsIntro")} {t("classPage.foldersIntro")}
      </p>
      {(classUnits.isError || actions.setOn.isError || actions.setUnlockAll.isError) && (
        <div className="err" role="alert">
          {t("common.error")}
        </div>
      )}
      {!subject ? (
        <div className="folders">
          {SUBJECTS.map((s) => {
            const inside = unitsOfSubject(s.id);
            return (
              <Link key={s.id} to={`?folder=${s.id}`} className="folder" style={{ ["--c" as string]: s.color, ["--bg" as string]: s.bg }}>
                <span className="folder-ic" aria-hidden="true">
                  {s.icon}
                </span>
                <b>{t(`subjects.${s.id}`)}</b>
                <small>{t("classPage.folderOn", { on: inside.filter(isOn).length, total: inside.length })}</small>
              </Link>
            );
          })}
        </div>
      ) : (
        <>
          <Link to="?" className="btn small">
            {t("classPage.allFolders")}
          </Link>
          <h2 style={{ marginBlock: "14px 10px" }}>
            <span aria-hidden="true">{subject.icon}</span> {t(`subjects.${subject.id}`)}
          </h2>
          <RewardsProvider allowed={classRoom.soundOn}>
            <div className="unit-folders">
              {units.map((unit, i) => (
                <UnitFolder
                  key={unit.id}
                  subject={subject}
                  unit={unit}
                  index={i}
                  open={openUnit === unit.id}
                  onToggle={() => setParams({ folder: subject.id, unit: openUnit === unit.id ? "" : unit.id }, { replace: true })}
                />
              ))}
            </div>
          </RewardsProvider>
        </>
      )}
    </>
  );
}

const GROUPS: Shortcut["group"][] = ["floors", "exams", "games", "tasks"];

/** One unit: a row that opens to its switches and shortcuts. */
function UnitFolder({ subject, unit, index, open, onToggle }: { subject: SubjectDef; unit: UnitDef; index: number; open: boolean; onToggle: () => void }) {
  const { t } = useTranslation();
  const classRoom = useClassRoom();
  const classUnits = useClassUnits(classRoom.id);
  const actions = useClassUnitActions(classRoom.id);
  const { cue } = useRewards();
  const busy = actions.setOn.isPending || actions.setUnlockAll.isPending;
  const row = classUnits.data?.find((cu) => cu.unitId === unit.id);
  const base = `/teacher/class/${classRoom.id}/preview/${unit.id}`;
  const shortcuts = open ? unit.shortcuts() : [];
  return (
    <section className={`unit-folder ${row ? "" : "off"}`}>
      <h3>
        <button type="button" aria-expanded={open} aria-controls={`folder-${unit.id}`} onClick={onToggle}>
          <UnitArt subject={subject} unit={unit} index={index} />
          <Content locale={unit.contentLocale} dir={unit.contentDir}>
            {unit.title()}
          </Content>
          <span className="unit-folder-arrow" aria-hidden="true">
            ▾
          </span>
        </button>
      </h3>
      <div id={`folder-${unit.id}`} hidden={!open} className="unit-folder-body">
        {open && (
          <>
            <div className="unit-tools">
              <Link to={base} className="btn small primary">
                {t("classPage.previewUnit")}
              </Link>
              <span className={`pill ${unit.grade === classRoom.grade ? "ok" : ""}`}>{t("classPage.forGrade", { grade: t(`grades.${unit.grade}`) })}</span>
            </div>
            {GROUPS.map((group) => {
              const links = shortcuts.filter((s) => s.group === group);
              if (links.length === 0) return null;
              return (
                <div key={group}>
                  <h4>{t(`classPage.shortcuts.${group}`)}</h4>
                  <Content className="shortcuts" locale={unit.contentLocale} dir={unit.contentDir}>
                    {links.map((s) => (
                      <Link key={s.to} to={`${base}${s.to}`} className="btn small" onClick={() => group === "floors" && cue("door", 20)}>
                        <span aria-hidden="true">{s.icon}</span> {s.label}
                      </Link>
                    ))}
                  </Content>
                </div>
              );
            })}
            <div className="unit-switches">
              <label className="check switch">
                <input type="checkbox" checked={!!row} disabled={busy} onChange={(e) => actions.setOn.mutate({ unitId: unit.id, on: e.target.checked })} />
                {t("classPage.unitOn")}
              </label>
              {row && (
                <label className="check switch">
                  <input type="checkbox" checked={row.unlockAll} disabled={busy} onChange={(e) => actions.setUnlockAll.mutate({ unitId: unit.id, unlockAll: e.target.checked })} />
                  {t("teacher.unlockAll")}
                </label>
              )}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
