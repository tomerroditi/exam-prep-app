import { useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { classLabel } from "../../app/labels";
import { useRoster, useRosterActions } from "../../app/session";
import { useDialogs } from "../../components/ui";
import type { Session } from "../../data";
import { useClassRoom } from "./ClassLayout";

/** The Students tab: who is in the class, their personal codes, and the slips to print. */
export default function ClassStudents({ session }: { session: Session }) {
  const { t } = useTranslation();
  const classRoom = useClassRoom();
  const roster = useRoster(classRoom.id);
  const actions = useRosterActions(classRoom.id);
  const dialogs = useDialogs();
  const [names, setNames] = useState("");

  const students = (roster.data ?? []).map((entry) => entry.student).sort((a, b) => a.displayName.localeCompare(b.displayName, "he"));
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
      <p className="sub">{t("teacher.howTo")}</p>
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
        <div className="row" style={{ marginBlockEnd: 8 }}>
          <h2>{t("teacher.students", { count: students.length })}</h2>
          {students.length > 0 && (
            <button type="button" className="btn" onClick={() => window.print()}>
              {t("teacher.printCodes")}
            </button>
          )}
        </div>
        {roster.isPending ? (
          <p className="sub">{t("common.loading")}</p>
        ) : students.length ? (
          <div className="table-wrap">
            <table className="roster">
              <thead>
                <tr>
                  <th>{t("teacher.colStudent")}</th>
                  <th>{t("teacher.colCode")}</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {students.map((student) => (
                  <tr key={student.id}>
                    <td>
                      <b dir="auto">{student.displayName}</b>
                    </td>
                    <td>
                      <span className="code" style={{ fontSize: 16 }}>
                        {student.code}
                      </span>
                    </td>
                    <td>
                      <div className="actions">
                        <button type="button" className="btn small" onClick={() => dialogs.confirm(t("teacher.newCodeConfirm", { name: student.displayName }), () => actions.regenerate.mutate(student.id))}>
                          {t("teacher.newCode")}
                        </button>
                        <button type="button" className="btn small" onClick={() => dialogs.confirm(t("teacher.removeConfirm", { name: student.displayName }), () => actions.remove.mutate(student.id))}>
                          {t("teacher.remove")}
                        </button>
                      </div>
                    </td>
                  </tr>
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
        {students.map((student) => (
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
