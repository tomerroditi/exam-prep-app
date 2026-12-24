import { useState } from "react";
import { usePlayFx } from "../../../rewards/PlayFx";
import type { ActivityProps } from "../types";
import { useBuilding } from "./context";
import { Note } from "./widgets";

export interface Field {
  key: string;
  label: string;
  hint: string;
  /** An example answer shown under the part, for the child to write their own like it. */
  example?: string;
}

/**
 * A floor 4 writing form (a travel journal, a story): the child fills in every part and checks
 * that none is empty. What they write stays on this screen and is never saved: the saved attempt
 * says only how many parts were filled, and a full form finishes the floor.
 */
export default function FieldsForm({ fields: JOURNAL_FIELDS, topic, onFinish }: ActivityProps & { fields: Field[]; topic: string }) {
  const { c } = useBuilding().kit;
  const cheer = usePlayFx();
  const [values, setValues] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);
  const missing = JOURNAL_FIELDS.filter((f) => !(values[f.key] ?? "").trim());
  const filled = JOURNAL_FIELDS.length - missing.length;
  return (
    <div className="card b5-sheet">
      {JOURNAL_FIELDS.map((f) => (
        <div key={f.key} className="field">
          <label htmlFor={`bld-f-${f.key}`}>{c("journal.fieldLabel", { label: f.label, hint: f.hint })}</label>
          {f.example && <p className="sub tn-example">{c("journal.example", { text: f.example })}</p>}
          <textarea id={`bld-f-${f.key}`} className="text" dir="auto" disabled={checked} value={values[f.key] ?? ""} onChange={(e) => setValues((old) => ({ ...old, [f.key]: e.target.value }))} />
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
            <button type="button" className="btn primary" onClick={() => onFinish({ correct: filled, total: JOURNAL_FIELDS.length, topics: { [topic]: { ok: 1, bad: 0 } } })}>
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
