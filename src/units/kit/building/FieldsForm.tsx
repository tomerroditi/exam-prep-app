import { useState } from "react";
import { usePlayFx } from "../../../rewards/PlayFx";
import type { ActivityProps } from "../types";
import { answerWords, missingSubjects, wordCount, type Subject } from "./answerCheck";
import { useBuilding } from "./context";
import { shareText, writingText, type ShareOutcome } from "./shareText";
import { Note } from "./widgets";

export interface Field {
  key: string;
  label: string;
  hint: string;
  /** An example answer shown under the part, for the child to write their own like it. */
  example?: string;
  /** How many different words the part needs. */
  minWords?: number;
  /** The part must name one of these. */
  oneOf?: string[];
  /** What the part should tell about. Missing ones are a tip and never stop the child: they may have used other words. */
  about?: Subject[];
}

const named = (text: string, names: string[]) => {
  const said = answerWords(text).join(" ");
  return names.some((n) => said.includes(n));
};
/** What is wrong with a part that has something written in it. */
export const partProblem = (f: Field, text: string): "short" | "pick" | null => (f.oneOf && !named(text, f.oneOf) ? "pick" : f.minWords && wordCount(text) < f.minWords ? "short" : null);

/** Sends what the child wrote to the teacher, by an app the child picks. Its words are the unit's `send.*`. */
function SendToTeacher({ parts }: { parts: { label: string; text: string }[] }) {
  const { c } = useBuilding().kit;
  const [outcome, setOutcome] = useState<ShareOutcome | null>(null);
  return (
    <div className="b5-send">
      <b>{c("send.title")}</b>
      <p>{c("send.body")}</p>
      <button type="button" className="btn primary" onClick={() => void shareText(writingText(c("send.heading"), parts)).then(setOutcome)}>
        {c("send.button")}
      </button>
      {outcome && outcome !== "cancelled" && <p role="status">{c(`send.${outcome}`)}</p>}
    </div>
  );
}

/**
 * A floor 4 writing form (a travel journal, a story): the child fills in every part and checks
 * it: none may be empty, and each says what it still needs. What they write stays on this screen and is never saved: the saved attempt
 * says only how many parts were filled, and a full form finishes the floor.
 */
export default function FieldsForm({ fields: JOURNAL_FIELDS, topic, send, onFinish }: ActivityProps & { fields: Field[]; topic: string; /** Offer to send the writing to the teacher. */ send?: boolean }) {
  const { c } = useBuilding().kit;
  const cheer = usePlayFx();
  const [values, setValues] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);
  const missing = JOURNAL_FIELDS.filter((f) => !(values[f.key] ?? "").trim());
  const toFix = JOURNAL_FIELDS.filter((f) => !missing.includes(f) && partProblem(f, values[f.key] ?? ""));
  const tips = JOURNAL_FIELDS.map((f) => ({ f, asks: missingSubjects(values[f.key] ?? "", f.about ?? []).map((s) => s.ask) })).filter((x) => x.asks.length > 0 && !missing.includes(x.f) && !toFix.includes(x.f));
  const good = missing.length + toFix.length === 0;
  return (
    <div className="card b5-sheet">
      {JOURNAL_FIELDS.map((f) => (
        <div key={f.key} className="field">
          <label htmlFor={`bld-f-${f.key}`}>{c("journal.fieldLabel", { label: f.label, hint: f.hint })}</label>
          {f.example && <p className="sub tn-example">{c("journal.example", { text: f.example })}</p>}
          <textarea id={`bld-f-${f.key}`} className="text" dir="auto" disabled={checked} value={values[f.key] ?? ""} onChange={(e) => setValues((old) => ({ ...old, [f.key]: e.target.value }))} />
          {checked && toFix.includes(f) && <p className="b5-fix">{c(`journal.${partProblem(f, values[f.key] ?? "")}`, { n: f.minWords ?? 0 })}</p>}
        </div>
      ))}
      {!checked ? (
        <button
          type="button"
          className="btn primary"
          onClick={(e) => {
            if (good && tips.length === 0) cheer.right(e.currentTarget);
            else cheer.wrong();
            setChecked(true);
          }}
        >
          {c("journal.check")}
        </button>
      ) : good ? (
        <>
          {tips.length > 0 ? (
            <Note title={c("journal.tips")} tone="warning">
              <ul>
                {tips.map(({ f, asks }) => (
                  <li key={f.key}>
                    <b>{f.label}:</b> {asks.join(" ")}
                  </li>
                ))}
              </ul>
              <p>{c("journal.tipsBody")}</p>
            </Note>
          ) : (
            <Note title={c("journal.full")}>{c("journal.fullBody")}</Note>
          )}
          {send && <SendToTeacher parts={JOURNAL_FIELDS.map((f) => ({ label: f.label, text: values[f.key] ?? "" }))} />}
          <div className="footer">
            {tips.length > 0 && (
              <button type="button" className="btn" onClick={() => setChecked(false)}>
                {c("journal.improve")}
              </button>
            )}
            <button type="button" className="btn primary" onClick={() => onFinish({ correct: JOURNAL_FIELDS.length, total: JOURNAL_FIELDS.length, topics: { [topic]: { ok: 1, bad: 0 } }, extra: send && <p className="sub">{c("send.onlyFull")}</p> })}>
              {c("check.toSummary")}
            </button>
          </div>
        </>
      ) : (
        <>
          <Note title={missing.length ? c("journal.missing", { count: missing.length }) : c("journal.fix")} tone="warning">
            {missing.length > 0 && <p>{c("journal.missingList", { list: missing.map((m) => m.label).join(" • ") })}</p>}
            {toFix.length > 0 && <p>{c("journal.fixList", { list: toFix.map((m) => m.label).join(" • ") })}</p>}
          </Note>
          <button type="button" className="btn" onClick={() => setChecked(false)}>
            {c("journal.back")}
          </button>
        </>
      )}
    </div>
  );
}
