import { useRef, useState } from "react";
import { Html } from "../../../components/ui";
import { WS_A, WS_B, isTarget, sameAnswer, words } from "../../../content/building4";
import { c } from "../../../content/building4/strings";
import type { TopicTally } from "../../../data/types";
import { usePlayFx } from "../../../rewards/PlayFx";
import { Note } from "../../kit/building/widgets";
import type { ActivityProps } from "../../kit/types";
import { record } from "../../kit/util";

// Floor 1's practice, as on the author's site: the child answers every row, presses "check",
// sees what was right, may try again, then goes on to the summary, where the score is saved.
// Nothing the child types is saved: only how many rows were right.

/**
 * Part A: tap the referents in ten sentences. A sentence is right when every referent in it is
 * marked and nothing else is; a sentence with a mistake shows its referents.
 */
export function TapReferents({ onFinish }: ActivityProps) {
  const cheer = usePlayFx();
  const tally = useRef<Record<string, TopicTally>>({});
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [checked, setChecked] = useState(false);
  const rows = WS_A.map((r) => ({ ...r, words: words(r.sentence) }));
  const key = (ri: number, wi: number) => `${ri}-${wi}`;
  const total = rows.reduce((n, r) => n + r.targets.length, 0);
  const good = rows.reduce((n, r, ri) => n + r.words.filter((w, wi) => picked.has(key(ri, wi)) && isTarget(w.clean, r.targets)).length, 0);
  const bad = rows.reduce((n, r, ri) => n + r.words.filter((w, wi) => picked.has(key(ri, wi)) && !isTarget(w.clean, r.targets)).length, 0);
  const rowOk = rows.map((r, ri) => r.words.every((w, wi) => picked.has(key(ri, wi)) === isTarget(w.clean, r.targets)));
  const right = rowOk.filter(Boolean).length;
  const toggle = (k: string) =>
    setPicked((old) => {
      const next = new Set(old);
      if (!next.delete(k)) next.add(k);
      return next;
    });

  function check(el: Element) {
    rowOk.forEach((ok) => record(tally.current, "referent", ok));
    if (rowOk.every(Boolean)) cheer.right(el);
    else cheer.wrong();
    setChecked(true);
  }

  return (
    <div className="card b5-sheet">
      <Html html={c("f1.aTask")} />
      <p className="sub">{c("tapr.intro")}</p>
      {rows.map((r, ri) => (
        <div key={ri} className={`b5-tap-row${checked ? (rowOk[ri] ? " is-ok" : " is-off") : ""}`} role="group" aria-label={c("tapr.row", { n: ri + 1 })}>
          <span className="b5-qnum" aria-hidden="true">
            {ri + 1}
          </span>
          <div className="b5-words">
            {r.words.map((w, wi) => {
              const on = picked.has(key(ri, wi));
              const target = isTarget(w.clean, r.targets);
              const state = !checked ? (on ? "sel" : "") : on ? (target ? "right" : "wrong") : target ? "miss" : "";
              return (
                <button key={wi} type="button" className={`tok ${state}`} aria-pressed={on} disabled={checked} onClick={() => toggle(key(ri, wi))}>
                  {w.w}
                </button>
              );
            })}
          </div>
          {checked && !rowOk[ri] && <p className="sub">{c("tapr.targets", { list: r.targets.join(", ") })}</p>}
        </div>
      ))}
      {!checked ? (
        <button type="button" className="btn primary" disabled={picked.size === 0} onClick={(e) => check(e.currentTarget)}>
          {c("check.check")}
        </button>
      ) : (
        <>
          {bad === 0 && good === total ? (
            <Note title={c("tapr.perfect", { n: good, total })}>{c("tapr.perfectBody")}</Note>
          ) : (
            <Note title={c("tapr.some", { n: good, total, wrong: bad })} tone="warning">
              {c("tapr.someBody")}
            </Note>
          )}
          <div className="footer">
            <button
              type="button"
              className="btn"
              onClick={() => {
                setPicked(new Set());
                setChecked(false);
              }}
            >
              {c("tapr.again")}
            </button>
            <button type="button" className="btn primary" onClick={() => onFinish({ correct: right, total: rows.length, topics: tally.current })}>
              {c("check.toSummary")}
            </button>
          </div>
        </>
      )}
    </div>
  );
}

/** Part B: write each possessive word as two words. The typed words are checked here and dropped. */
export function SplitPossessive({ onFinish }: ActivityProps) {
  const cheer = usePlayFx();
  const tally = useRef<Record<string, TopicTally>>({});
  const [vals, setVals] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);
  const answered = WS_B.filter((r) => (vals[r.word] ?? "").trim()).length;
  const ok = (r: (typeof WS_B)[number]) => sameAnswer(vals[r.word] ?? "", r.answer);
  const right = WS_B.filter(ok).length;

  function check(el: Element) {
    WS_B.forEach((r) => record(tally.current, "possessive", ok(r)));
    if (right === WS_B.length) cheer.right(el);
    else cheer.wrong();
    setChecked(true);
  }

  return (
    <div className="card b5-sheet">
      <Html html={c("f1.bTask")} />
      {WS_B.map((r, i) => (
        <div key={r.word} className="b5-ws-row field">
          <p>
            <b>{c("split.row", { n: i + 1 })}</b>
          </p>
          <label htmlFor={`b4-split-${i}`}>{c("split.label", { word: r.word, hint: r.hint })}</label>
          <input id={`b4-split-${i}`} className="text" dir="auto" autoComplete="off" disabled={checked} value={vals[r.word] ?? ""} onChange={(e) => setVals((old) => ({ ...old, [r.word]: e.target.value }))} />
          {checked && <p className="sub">{ok(r) ? c("split.right") : c("split.answer", { a: r.answer })}</p>}
        </div>
      ))}
      {!checked ? (
        <button type="button" className="btn primary" disabled={answered < WS_B.length} onClick={(e) => check(e.currentTarget)}>
          {answered < WS_B.length ? c("check.fillLeft", { n: WS_B.length - answered }) : c("check.check")}
        </button>
      ) : (
        <>
          {right === WS_B.length ? (
            <Note title={c("split.perfect", { n: right, total: WS_B.length })}>{c("split.perfectBody")}</Note>
          ) : (
            <Note title={c("split.some", { n: right, total: WS_B.length })} tone="warning">
              {c("split.someBody")}
            </Note>
          )}
          <div className="footer">
            <button
              type="button"
              className="btn"
              onClick={() => {
                setVals({});
                setChecked(false);
              }}
            >
              {c("tapr.again")}
            </button>
            <button type="button" className="btn primary" onClick={() => onFinish({ correct: right, total: WS_B.length, topics: tally.current })}>
              {c("check.toSummary")}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
