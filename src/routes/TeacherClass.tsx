import { useMemo, useState } from "react";
import { Link, Navigate, useParams } from "react-router";
import { useTranslation } from "react-i18next";
import { useMyClasses, useRoster, useSetUnlockAll } from "../app/session";
import { Content } from "../components/ui";
import { c } from "../content/nouns/strings";
import type { RosterEntry, Session } from "../data";
import { averageBest, buildProgress, passedCount, starString, starsFor, weakTopics } from "../domain/progress";
import { LEVEL_COUNT } from "../units/nouns/config";
import { reportText } from "../units/nouns/report";
import { RULES } from "../units/nouns/rules";
import { TeacherBar } from "./Teacher";

function StudentRow({ entry, className, unlockAll }: { entry: RosterEntry; className: string; unlockAll: boolean }) {
  const { t, i18n } = useTranslation();
  const [open, setOpen] = useState(false);
  const p = useMemo(() => buildProgress(entry.attempts, RULES), [entry.attempts]);
  const levels = Array.from({ length: LEVEL_COUNT }, (_, i) => i);
  const avg = averageBest(p);
  const weak = weakTopics(p);
  const levelNames = levels.map((i) => t(`levels.${i}`, { lng: "he" }));
  return (
    <>
      <tr>
        <td>
          <b dir="auto">{entry.student.displayName}</b>
        </td>
        <td>
          {levels.map((level) => (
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

export default function TeacherClass({ session }: { session: Session }) {
  const { t } = useTranslation();
  const { classId = "" } = useParams();
  const classes = useMyClasses(session);
  const roster = useRoster(classId);
  const setUnlockAll = useSetUnlockAll(session);
  const classRoom = classes.data?.find((cl) => cl.id === classId);

  if (classes.isPending) return <p className="sub">{t("common.loading")}</p>;
  if (!classRoom) return <Navigate to="/teacher" replace />;
  const students = [...(roster.data ?? [])].sort((a, b) => a.student.displayName.localeCompare(b.student.displayName, "he"));

  return (
    <>
      <TeacherBar session={session} />
      <Link to="/teacher" className="link">
        {t("teacher.back")}
      </Link>
      <div className="row" style={{ marginBlock: "8px 12px" }}>
        <h1 dir="auto">{classRoom.name}</h1>
        <div>
          <span className="sub">{t("teacher.code")}: </span>
          <span className="code">{classRoom.joinCode}</span>
        </div>
      </div>
      <p className="sub">{t("teacher.unit", { unit: c("unit.title") })}</p>
      <div className="card">
        <label style={{ display: "flex", gap: 8, alignItems: "center", minBlockSize: 44 }}>
          <input type="checkbox" checked={classRoom.unlockAll} disabled={setUnlockAll.isPending} onChange={(e) => setUnlockAll.mutate({ classId, unlockAll: e.target.checked })} />
          {t("teacher.unlockAll")}
        </label>
      </div>
      <div className="card">
        {roster.isPending ? (
          <p className="sub">{t("common.loading")}</p>
        ) : students.length ? (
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
                {students.map((entry) => (
                  <StudentRow key={entry.student.id} entry={entry} className={classRoom.name} unlockAll={classRoom.unlockAll} />
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="sub">{t("teacher.noStudents")}</p>
        )}
      </div>
    </>
  );
}
