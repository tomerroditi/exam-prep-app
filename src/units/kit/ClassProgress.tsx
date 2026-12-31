import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { levelLabel } from "../../app/labels";
import { StudentName } from "../../components/StudentName";
import { Content } from "../../components/ui";
import { downloadXlsx } from "../../components/xlsx";
import type { RosterEntry } from "../../data";
import { averageBest, buildProgress, passedCount, starString, starsFor, weakTopics } from "../../domain/progress";
import { unfinishedOf } from "../../domain/unfinished";
import type { UnitClassProgressProps } from "../types";
import { progressSheets } from "./progressSheets";
import { reportText } from "./reportText";
import type { UnitKit } from "./types";

function StudentRow({ kit, entry, className, unlockAll }: { kit: UnitKit; entry: RosterEntry; className: string; unlockAll: boolean }) {
  const { t, i18n } = useTranslation();
  const { c, rules: RULES } = kit;
  const LEVELS = Array.from({ length: RULES.levelCount }, (_, i) => i);
  const [open, setOpen] = useState(false);
  const p = useMemo(() => buildProgress(entry.attempts, RULES), [entry.attempts, RULES]);
  const avg = averageBest(p);
  const weak = weakTopics(p);
  const unfinished = useMemo(() => unfinishedOf(entry.attempts), [entry.attempts]);
  const levelNames = LEVELS.map((i) => levelLabel(t, i, kit.levelName, kit.locale));
  return (
    <>
        <tr>
          <td>
            <StudentName name={entry.student.displayName} />
          </td>
          <td>
            {LEVELS.map((level) => (
              <div key={level}>
                {LEVELS.length > 1 ? (
                  <>
                    {levelLabel(t, level, kit.levelName)}: {passedCount(p, level, RULES)} <span className="stars">{starString(starsFor(p, level, RULES))}</span>
                  </>
                ) : (
                  t("teacher.passedOf", { n: passedCount(p, level, RULES), need: RULES.need })
                )}
              </div>
            ))}
            {unfinished.length > 0 && (
              <div className="unfinished">
                <b>{t("teacher.unfinished")}</b>
                {unfinished.map((u) => (
                  <div key={u.activityId}>
                    <Content locale={kit.locale} dir={kit.dir}>{c(`acts.${u.activityId}.n`)}</Content>
                    <small>{t("teacher.unfinishedOf", { n: u.answered, total: u.total })}</small>
                  </div>
                ))}
              </div>
            )}
          </td>
          <td>{avg === null ? "–" : `${avg}%`}</td>
          <td>
            <Content locale={kit.locale} dir={kit.dir}>{weak.length ? weak.map((topic) => c(`topics.${topic}`)).join(", ") : "–"}</Content>
          </td>
          <td>{p.lastActiveAt ? new Date(p.lastActiveAt).toLocaleDateString(i18n.language) : t("teacher.never")}</td>
          <td>
            {entry.attempts.length > 0 && (
              <button type="button" className="btn small" aria-expanded={open} onClick={() => setOpen(!open)}>
                {t(open ? "teacher.hide" : "teacher.details")}
              </button>
            )}
          </td>
        </tr>
        {open && (
          <tr>
            <td colSpan={6}>
              <Content locale={kit.locale} dir={kit.dir}>
                <pre className="report">{reportText(kit, p, { name: entry.student.displayName, className, unlockAll }, levelNames)}</pre>
              </Content>
            </td>
          </tr>
        )}
    </>
  );
}

/** The teacher's view of one class in a unit: levels passed, average, weak topics. */
export default function KitClassProgress({ kit, roster, className, unlockAll }: UnitClassProgressProps & { kit: UnitKit }) {
  const { t, i18n } = useTranslation();
  const exportXlsx = () =>
    downloadXlsx(
      t("teacher.exportFile", { unit: kit.c("unit.title"), cls: className }),
      progressSheets(kit, roster, unlockAll, t, { rtl: i18n.dir() === "rtl", dateLocale: i18n.language }),
    );
  return (
    <>
    <div className="actions">
      <button type="button" className="btn small" onClick={exportXlsx}>
        {t("teacher.exportExcel")}
      </button>
    </div>
    <div className="table-wrap">
      <table className="roster">
        <thead>
          <tr>
            <th>{t("teacher.colStudent")}</th>
            <th>{t("teacher.colLevels")}</th>
            <th>{t("teacher.colAvg")}</th>
            <th>{t("teacher.colWeak")}</th>
            <th>{t("teacher.colLast")}</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {roster.map((entry) => (
            <StudentRow key={entry.student.id} kit={kit} entry={entry} className={className} unlockAll={unlockAll} />
          ))}
        </tbody>
      </table>
    </div>
    </>
  );
}
