import { useEffect, useRef, useState, type FormEvent } from "react";
import { flushSync } from "react-dom";
import { useTranslation } from "react-i18next";
import { classLabel } from "../../app/labels";
import { useRoster, useRosterActions } from "../../app/session";
import { StudentName } from "../../components/StudentName";
import { useDialogs } from "../../components/ui";
import { cleanStudentName as tidy, type Session, type Student, type StudentRename } from "../../data";
import { compareStudents } from "../../domain/testStudent";
import { useClassRoom } from "./ClassLayout";

/**
 * The Students tab: who is in the class, their personal codes, and the slips to print. A teacher
 * picks students to remove, re-code or print together, or edits every name at once.
 */
export default function ClassStudents({ session }: { session: Session }) {
  const { t } = useTranslation();
  const classRoom = useClassRoom();
  const roster = useRoster(classRoom.id);
  const actions = useRosterActions(classRoom.id);
  const dialogs = useDialogs();
  const [names, setNames] = useState("");
  const [picked, setPicked] = useState<ReadonlySet<string>>(new Set());
  /** The name editor's drafts by student id, or null when the editor is closed. */
  const [drafts, setDrafts] = useState<Record<string, string> | null>(null);
  /** The students whose slips are printed; null prints the whole class. */
  const [printIds, setPrintIds] = useState<ReadonlySet<string> | null>(null);
  const allBox = useRef<HTMLInputElement>(null);

  const students = (roster.data ?? []).map((entry) => entry.student).sort(compareStudents);
  const label = classLabel(t, classRoom);
  const failed = actions.add.isError || actions.remove.isError || actions.regenerate.isError || actions.rename.isError;
  const busy = actions.remove.isPending || actions.regenerate.isPending || actions.rename.isPending;
  // A removed student drops out of the selection on its own.
  const selected = students.filter((s) => picked.has(s.id));
  const editing = drafts !== null;
  const allPicked = students.length > 0 && selected.length === students.length;
  const renames: StudentRename[] = drafts
    ? students.filter((s) => drafts[s.id] !== undefined && tidy(drafts[s.id]) !== s.displayName).map((s) => ({ studentId: s.id, displayName: drafts[s.id] }))
    : [];
  const blankDraft = drafts ? Object.values(drafts).some((d) => !tidy(d)) : false;
  const slipStudents = printIds ? students.filter((s) => printIds.has(s.id)) : students;

  useEffect(() => {
    if (allBox.current) allBox.current.indeterminate = selected.length > 0 && !allPicked;
  }, [selected.length, allPicked]);

  function addStudents(e: FormEvent) {
    e.preventDefault();
    const list = names.split("\n").map(tidy).filter(Boolean);
    if (list.length) actions.add.mutate(list, { onSuccess: () => setNames("") });
  }

  function toggle(id: string, on: boolean) {
    setPicked((prev) => {
      const next = new Set(prev);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  function print(ids: ReadonlySet<string> | null) {
    flushSync(() => setPrintIds(ids));
    window.print();
    setPrintIds(null);
  }

  const ids = (list: Student[]) => list.map((s) => s.id);
  const clearPicked = () => setPicked(new Set());

  function newCodesForSelected() {
    dialogs.confirm(t("teacher.newCodesConfirm", { count: selected.length }), () => actions.regenerate.mutate(ids(selected)));
  }
  function removeSelected() {
    dialogs.confirm(t("teacher.removeManyConfirm", { count: selected.length }), () => actions.remove.mutate(ids(selected), { onSuccess: clearPicked }));
  }
  function saveNames(e: FormEvent) {
    e.preventDefault();
    if (!renames.length) return setDrafts(null);
    actions.rename.mutate(renames, { onSuccess: () => setDrafts(null) });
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
      </form>
      <form className="card" onSubmit={saveNames}>
        <div className="row" style={{ marginBlockEnd: 8 }}>
          <h2>{t("teacher.students", { count: students.length })}</h2>
          {students.length > 0 && !editing && (
            <div className="actions">
              <button type="button" className="btn" onClick={() => setDrafts(Object.fromEntries(students.map((s) => [s.id, s.displayName])))}>
                {t("teacher.editNames")}
              </button>
              <button type="button" className="btn" onClick={() => print(null)}>
                {t("teacher.printCodes")}
              </button>
            </div>
          )}
          {editing && (
            <div className="actions">
              <button type="submit" className="btn primary" disabled={busy || blankDraft}>
                {t("teacher.saveNames", { count: renames.length })}
              </button>
              <button type="button" className="btn" disabled={busy} onClick={() => setDrafts(null)}>
                {t("common.cancel")}
              </button>
            </div>
          )}
        </div>
        {editing && blankDraft && (
          <p className="err" role="alert">
            {t("teacher.blankName")}
          </p>
        )}
        {!editing && selected.length > 0 && (
          <div className="banner" role="region" aria-label={t("teacher.selectionBar")}>
            <b aria-live="polite">{t("teacher.selected", { count: selected.length })}</b>
            <div className="actions">
              <button type="button" className="btn small" disabled={busy} onClick={newCodesForSelected}>
                {t("teacher.newCodes")}
              </button>
              <button type="button" className="btn small" onClick={() => print(new Set(ids(selected)))}>
                {t("teacher.printSelected")}
              </button>
              <button type="button" className="btn small" disabled={busy} onClick={removeSelected}>
                {t("teacher.remove")}
              </button>
              <button type="button" className="btn small" onClick={clearPicked}>
                {t("teacher.clearSelection")}
              </button>
            </div>
          </div>
        )}
        {failed && (
          <div className="err" role="alert">
            {t("common.error")}
          </div>
        )}
        {roster.isPending ? (
          <p className="sub">{t("common.loading")}</p>
        ) : students.length ? (
          <div className="table-wrap">
            <table className="roster">
              <thead>
                <tr>
                  {!editing && (
                    <th className="pick">
                      <label className="pick-box">
                        <input ref={allBox} type="checkbox" aria-label={t("teacher.selectAll")} checked={allPicked} onChange={(e) => setPicked(new Set(e.target.checked ? ids(students) : []))} />
                      </label>
                    </th>
                  )}
                  <th>{t("teacher.colStudent")}</th>
                  <th>{t("teacher.colCode")}</th>
                  {!editing && <th />}
                </tr>
              </thead>
              <tbody>
                {students.map((student) => (
                  <tr key={student.id}>
                    {!editing && (
                      <td className="pick">
                        <label className="pick-box">
                          <input type="checkbox" aria-label={t("teacher.selectStudent", { name: student.displayName })} checked={picked.has(student.id)} onChange={(e) => toggle(student.id, e.target.checked)} />
                        </label>
                      </td>
                    )}
                    <td>
                      {drafts ? (
                        <input
                          className="text"
                          dir="auto"
                          autoComplete="off"
                          aria-label={t("teacher.nameOf", { name: student.displayName })}
                          aria-invalid={!tidy(drafts[student.id] ?? "")}
                          value={drafts[student.id] ?? ""}
                          onChange={(e) => setDrafts({ ...drafts, [student.id]: e.target.value })}
                        />
                      ) : (
                        <StudentName name={student.displayName} />
                      )}
                    </td>
                    <td>
                      <span className="code" style={{ fontSize: 16 }}>
                        {student.code}
                      </span>
                    </td>
                    {!editing && (
                      <td>
                        <div className="actions">
                          <button type="button" className="btn small" onClick={() => dialogs.confirm(t("teacher.newCodeConfirm", { name: student.displayName }), () => actions.regenerate.mutate([student.id]))}>
                            {t("teacher.newCode")}
                          </button>
                          <button type="button" className="btn small" onClick={() => dialogs.confirm(t("teacher.removeConfirm", { name: student.displayName }), () => actions.remove.mutate([student.id]))}>
                            {t("teacher.remove")}
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="sub">{t("teacher.noStudents")}</p>
        )}
      </form>
      {/* Printed only: one slip per child to cut out and hand over. */}
      <div className="slips" aria-hidden="true">
        {slipStudents.map((student) => (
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
