import { useMemo, useState, type FormEvent } from "react";
import { Link, Navigate, useParams } from "react-router";
import { useTranslation } from "react-i18next";
import { classLabel } from "../app/labels";
import { useMyClasses, useRoster, useRosterActions, useSetUnlockAll } from "../app/session";
import { Content, useDialogs } from "../components/ui";
import { c } from "../content/nouns/strings";
import type { RosterEntry, Session } from "../data";
import { averageBest, buildProgress, passedCount, starString, starsFor, weakTopics } from "../domain/progress";
import { LEVEL_COUNT } from "../units/nouns/config";
import { reportText } from "../units/nouns/report";
import { RULES } from "../units/nouns/rules";
import { TeacherBar } from "./Teacher";

function StudentRow({ entry, className, unlockAll, onNewCode, onRemove }: { entry: RosterEntry; className: string; unlockAll: boolean; onNewCode: () => void; onRemove: () => void }) {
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
          <span className="code" style={{ fontSize: 16 }}>
            {entry.student.code}
          </span>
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
          <div className="actions">
            {entry.attempts.length > 0 && (
              <button type="button" className="btn small" aria-expanded={open} onClick={() => setOpen(!open)}>
                {t(open ? "teacher.hide" : "teacher.details")}
              </button>
            )}
            <button type="button" className="btn small" onClick={onNewCode}>
              {t("teacher.newCode")}
            </button>
            <button type="button" className="btn small" onClick={onRemove}>
              {t("teacher.remove")}
            </button>
          </div>
        </td>
      </tr>
      {open && (
        <tr>
          <td colSpan={7}>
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
  const actions = useRosterActions(classId);
  const dialogs = useDialogs();
  const [names, setNames] = useState("");
  const classRoom = classes.data?.find((cl) => cl.id === classId);

  if (classes.isPending) return <p className="sub">{t("common.loading")}</p>;
  if (!classRoom) return <Navigate to="/teacher" replace />;
  const students = [...(roster.data ?? [])].sort((a, b) => a.student.displayName.localeCompare(b.student.displayName, "he"));
  const label = classLabel(t, classRoom);
  const failed = actions.add.isError || actions.remove.isError || actions.regenerate.isError;

  function addStudents(e: FormEvent) {
    e.preventDefault();
    const list = names
      .split("\n")
      .map((n) => n.trim().replace(/\s+/g, " "))
      .filter(Boolean);
    if (list.length) actions.add.mutate(list, { onSuccess: () => setNames("") });
  }

  return (
    <>
      <TeacherBar session={session} />
      <Link to="/teacher" className="link">
        {t("teacher.back")}
      </Link>
      <div className="row" style={{ marginBlock: "8px 12px" }}>
        <h1>
          <bdi>{t("home.classLine", { cls: label })}</bdi>
        </h1>
        {students.length > 0 && (
          <button type="button" className="btn" onClick={() => window.print()}>
            {t("teacher.printCodes")}
          </button>
        )}
      </div>
      <p className="sub">
        {t("teacher.unit", { unit: c("unit.title") })} · {t("teacher.students", { count: students.length })}
      </p>
      <div className="card">
        <label style={{ display: "flex", gap: 8, alignItems: "center", minBlockSize: 44 }}>
          <input type="checkbox" checked={classRoom.unlockAll} disabled={setUnlockAll.isPending} onChange={(e) => setUnlockAll.mutate({ classId, unlockAll: e.target.checked })} />
          {t("teacher.unlockAll")}
        </label>
      </div>
      <form className="card" onSubmit={addStudents}>
        <div className="field" style={{ marginBlockStart: 0 }}>
          <label htmlFor="names">{t("teacher.addStudents")}</label>
          <textarea id="names" className="text" dir="auto" autoComplete="off" placeholder={t("teacher.addStudentsHint")} value={names} onChange={(e) => setNames(e.target.value)} />
        </div>
        <button type="submit" className="btn primary" disabled={actions.add.isPending || !names.trim()}>
          {t("teacher.add")}
        </button>
        {failed && (
          <div className="err" role="alert">
            {t("common.error")}
          </div>
        )}
      </form>
      <div className="card">
        {roster.isPending ? (
          <p className="sub">{t("common.loading")}</p>
        ) : students.length ? (
          <div className="table-wrap">
            <table className="roster">
              <thead>
                <tr>
                  <th>{t("teacher.colStudent")}</th>
                  <th>{t("teacher.colCode")}</th>
                  <th>{t("teacher.colLevels")}</th>
                  <th>{t("teacher.colAvg")}</th>
                  <th>{t("teacher.colWeak")}</th>
                  <th>{t("teacher.colLast")}</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {students.map((entry) => (
                  <StudentRow
                    key={entry.student.id}
                    entry={entry}
                    className={classLabel(t, classRoom, "he")}
                    unlockAll={classRoom.unlockAll}
                    onNewCode={() => dialogs.confirm(t("teacher.newCodeConfirm", { name: entry.student.displayName }), () => actions.regenerate.mutate(entry.student.id))}
                    onRemove={() => dialogs.confirm(t("teacher.removeConfirm", { name: entry.student.displayName }), () => actions.remove.mutate(entry.student.id))}
                  />
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="sub">{t("teacher.noStudents")}</p>
        )}
      </div>
      {/* Printed only: one slip per child to cut out and hand over. */}
      <div className="slips" aria-hidden="true">
        {students.map(({ student }) => (
          <div key={student.id} className="slip">
            <b dir="auto">{student.displayName}</b>
            <small dir="auto">
              {session.school?.name} · <bdi>{t("home.classLine", { cls: label })}</bdi>
            </small>
            <span className="code">{student.code}</span>
            <small>{t("teacher.slipHint")}</small>
            <small dir="ltr">{window.location.host}</small>
          </div>
        ))}
      </div>
      {dialogs.node}
    </>
  );
}
