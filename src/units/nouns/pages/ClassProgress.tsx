import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Content } from "../../../components/ui";
import { c } from "../../../content/nouns/strings";
import type { RosterEntry } from "../../../data";
import { averageBest, buildProgress, passedCount, starString, starsFor, weakTopics } from "../../../domain/progress";
import type { UnitClassProgressProps } from "../../types";
import { LEVEL_COUNT } from "../config";
import { reportText } from "../report";
import { RULES } from "../rules";

const LEVELS = Array.from({ length: LEVEL_COUNT }, (_, i) => i);

function StudentRow({ entry, className, unlockAll }: { entry: RosterEntry; className: string; unlockAll: boolean }) {
  const { t, i18n } = useTranslation();
  const [open, setOpen] = useState(false);
  const p = useMemo(() => buildProgress(entry.attempts, RULES), [entry.attempts]);
  const avg = averageBest(p);
  const weak = weakTopics(p);
  const levelNames = LEVELS.map((i) => t(`levels.${i}`, { lng: "he" }));
  return (
    <>
      <tr>
        <td>
          <b dir="auto">{entry.student.displayName}</b>
        </td>
        <td>
          {LEVELS.map((level) => (
            <div key={level}>
              {t(`levels.${level}`)}: {passedCount(p, level, RULES)} <span className="stars">{starString(starsFor(p, level, RULES))}</span>
            </div>
          ))}
        </td>
        <td>{avg === null ? "–" : `${avg}%`}</td>
        <td>
          <Content>{weak.length ? weak.map((topic) => c(`topics.${topic}`)).join(", ") : "–"}</Content>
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
            <Content>
              <pre className="report">{reportText(p, { name: entry.student.displayName, className, unlockAll }, levelNames)}</pre>
            </Content>
          </td>
        </tr>
      )}
    </>
  );
}

/** The teacher's view of one class in the nouns unit: levels passed, average, weak topics. */
export default function ClassProgress({ roster, className, unlockAll }: UnitClassProgressProps) {
  const { t } = useTranslation();
  return (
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
            <StudentRow key={entry.student.id} entry={entry} className={className} unlockAll={unlockAll} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
