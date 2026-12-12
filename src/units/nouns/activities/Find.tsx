import { useMemo, useRef, useState } from "react";
import { PASSAGES } from "../../../content/nouns";
import { c } from "../../../content/nouns/strings";
import { Html } from "../../../components/ui";
import { PASS } from "../config";
import { usePlayFx } from "../../../rewards/PlayFx";
import type { ActivityProps } from "../types";
import { pick, record, type Tally } from "../util";

export default function Find({ level, onFinish, onHelp }: ActivityProps) {
  const cheer = usePlayFx();
  const [passage] = useState(() => pick(PASSAGES[level]));
  // Nouns are marked with * in the source text; trailing punctuation stays outside the button.
  const tokens = useMemo(
    () =>
      passage.p.split(" ").map((raw) => {
        const m = raw.replace("*", "").match(/^(.*?)([.,:!?]*)$/)!;
        return { w: m[1], punct: m[2], noun: raw.includes("*") };
      }),
    [passage],
  );
  const total = tokens.filter((t) => t.noun).length;
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [checked, setChecked] = useState(false);
  const tally = useRef<Tally>({});

  const hits = tokens.filter((t, i) => t.noun && selected.has(i));
  const missed = tokens.filter((t, i) => t.noun && !selected.has(i));
  const wrong = tokens.filter((t, i) => !t.noun && selected.has(i));
  const score = Math.round((hits.length / (total + wrong.length)) * 100);

  function check(el: Element) {
    // One celebration for the whole passage, not one per word.
    if (score >= PASS) cheer.right(el);
    else cheer.wrong();
    hits.forEach(() => record(tally.current, "find", true));
    [...missed, ...wrong].forEach(() => record(tally.current, "find", false));
    setChecked(true);
  }

  return (
    <>
      <div className="card">
        <div className="row">
          <h3 style={{ fontSize: 22 }}>{passage.t}</h3>
          <button type="button" className="btn help" onClick={() => onHelp("find")}>
            {c("q.help")}
          </button>
        </div>
        <Html className="sub" html={c("find.prompt", { total })} />
        <div className="passage">
          {tokens.map((t, i) => {
            const sel = selected.has(i);
            const state = !checked ? (sel ? "sel" : "") : t.noun ? (sel ? "right" : "miss") : sel ? "wrong" : "";
            return (
              <span key={i}>
                <button
                  type="button"
                  className={`tok ${state}`}
                  disabled={checked}
                  aria-pressed={sel}
                  onClick={() =>
                    setSelected((prev) => {
                      const next = new Set(prev);
                      if (!next.delete(i)) next.add(i);
                      return next;
                    })
                  }
                >
                  {t.w}
                </button>
                {t.punct}{" "}
              </span>
            );
          })}
        </div>
        <div className="sub" style={{ marginBlockStart: 6 }}>
          {c("find.marked")} <b>{selected.size}</b>
        </div>
      </div>
      {checked && (
        <div className={`card feedback ${score >= PASS ? "ok" : "no"}`} aria-live="polite">
          <b>
            {c("find.found", { good: hits.length, total })}
            {wrong.length ? c("find.badCount", { bad: wrong.length }) : ""}
          </b>
          {missed.length > 0 && (
            <div>
              {c("find.missed")} <b>{missed.map((t) => t.w).join(", ")}</b>
            </div>
          )}
          {wrong.length > 0 && (
            <div>
              {c("find.notNouns")} <b>{wrong.map((t) => t.w).join(", ")}</b>
            </div>
          )}
          <div className="legend">
            <span>
              <i style={{ background: "#c9f7d4" }} />
              {c("find.legendRight")}
            </span>
            <span>
              <i style={{ outline: "2px dashed #f59e0b", background: "#fff" }} />
              {c("find.legendMissed")}
            </span>
            <span>
              <i style={{ background: "#ffd9de" }} />
              {c("find.legendWrong")}
            </span>
          </div>
        </div>
      )}
      <div className="footer">
        {checked ? (
          <button type="button" className="btn primary" onClick={() => onFinish({ correct: hits.length, total, score, topics: tally.current })}>
            {c("q.toSummary")}
          </button>
        ) : (
          <button type="button" className="btn primary" onClick={(e) => check(e.currentTarget)}>
            {c("find.check")}
          </button>
        )}
      </div>
    </>
  );
}
