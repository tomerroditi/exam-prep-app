import { useState } from "react";
import { JOURNAL_FIELDS } from "../../../content/building5";
import { c } from "../../../content/building5/strings";
import { usePlayFx } from "../../../rewards/PlayFx";
import type { ActivityProps } from "../../kit/types";
import { Note } from "../pages/widgets";

/**
 * Floor 4: the travel journal. The child fills in eight parts and checks that none is empty.
 * What they write stays on this screen and is never saved: the saved attempt says only how many
 * parts were filled, and a full journal finishes the floor.
 */
export default function Journal({ onFinish }: ActivityProps) {
  const cheer = usePlayFx();
  const [values, setValues] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);
  const missing = JOURNAL_FIELDS.filter((f) => !(values[f.key] ?? "").trim());
  const filled = JOURNAL_FIELDS.length - missing.length;
  return (
    <div className="card b5-sheet">
      {JOURNAL_FIELDS.map((f) => (
        <div key={f.key} className="field">
          <label htmlFor={`b5-j-${f.key}`}>{c("journal.fieldLabel", { label: f.label, hint: f.hint })}</label>
          <textarea id={`b5-j-${f.key}`} className="text" dir="auto" disabled={checked} value={values[f.key] ?? ""} onChange={(e) => setValues((old) => ({ ...old, [f.key]: e.target.value }))} />
        </div>
      ))}
      {!checked ? (
        <button
          type="button"
          className="btn primary"
          onClick={(e) => {
            if (missing.length === 0) cheer.right(e.currentTarget);
            else cheer.wrong();
            setChecked(true);
          }}
        >
          {c("journal.check")}
        </button>
      ) : missing.length === 0 ? (
        <>
          <Note title={c("journal.full")}>{c("journal.fullBody")}</Note>
          <div className="footer">
            <button type="button" className="btn primary" onClick={() => onFinish({ correct: filled, total: JOURNAL_FIELDS.length, topics: { journal: { ok: 1, bad: 0 } } })}>
              {c("check.toSummary")}
            </button>
          </div>
        </>
      ) : (
        <>
          <Note title={c("journal.missing", { count: missing.length })} tone="warning">
            {c("journal.missingList", { list: missing.map((m) => m.label).join(" • ") })}
          </Note>
          <button type="button" className="btn" onClick={() => setChecked(false)}>
            {c("journal.back")}
          </button>
        </>
      )}
    </div>
  );
}
