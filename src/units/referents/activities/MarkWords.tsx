import { useRef, useState } from "react";
import { Html } from "../../../components/ui";
import { MARK, clean } from "../../../content/referents";
import { c, cList } from "../../../content/referents/strings";
import type { TopicTally } from "../../../data/types";
import { usePlayFx } from "../../../rewards/PlayFx";
import type { ActivityProps } from "../../kit/types";
import { pick, record } from "../../kit/util";
import { Dots } from "./Dots";

/** Part A: press every referent in a sentence, then check. A sentence is right only when exactly its referents are marked. */
export default function MarkWords({ onFinish }: ActivityProps) {
  const cheer = usePlayFx();
  const [i, setI] = useState(0);
  const [results, setResults] = useState<boolean[]>([]);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [checked, setChecked] = useState(false);
  const [empty, setEmpty] = useState(false);
  const [praise, setPraise] = useState("");
  const tally = useRef<Record<string, TopicTally>>({});

  const q = MARK[i];
  const words = q.s.split(" ");
  const isReferent = (k: number) => q.t.includes(clean(words[k]));
  const ok = words.every((_, k) => isReferent(k) === selected.has(k));

  function toggle(k: number) {
    setEmpty(false);
    setSelected((old) => {
      const next = new Set(old);
      if (!next.delete(k)) next.add(k);
      return next;
    });
  }
  function check(el: Element) {
    if (!selected.size) return setEmpty(true);
    if (ok) {
      cheer.right(el);
      setPraise(pick(cList("q.praise")));
    } else cheer.wrong();
    record(tally.current, "spot", ok);
    setResults((r) => [...r, ok]);
    setChecked(true);
  }
  function next() {
    if (i + 1 === MARK.length) return onFinish({ correct: results.filter(Boolean).length, total: MARK.length, topics: tally.current });
    setI(i + 1);
    setSelected(new Set());
    setChecked(false);
  }

  return (
    <>
      <Dots total={MARK.length} results={results} />
      <div className="card ref-mark">
        <div className="sub">{c("mark.counter", { i: i + 1, n: MARK.length })}</div>
        <Html className="prompt" html={c("mark.prompt")} />
        <div className="sentence">
          {words.map((word, k) => {
            const state = !checked ? (selected.has(k) ? "sel" : "") : selected.has(k) ? (isReferent(k) ? "right" : "wrong") : isReferent(k) ? "miss" : "";
            return (
              <span key={k}>
                <button type="button" className={`tok ${state}`} aria-pressed={selected.has(k)} disabled={checked} onClick={() => toggle(k)}>
                  {word}
                </button>{" "}
              </span>
            );
          })}
        </div>
        {/* The line keeps its height when there is no hint, so the button does not jump. */}
        <div className="sub" style={{ marginBlockEnd: 10, minBlockSize: "1.5em" }}>
          {q.t.length > 1 ? c("mark.hint") : ""}
        </div>
        {!checked && (
          <button type="button" className="btn primary" onClick={(e) => check(e.currentTarget)}>
            {c("mark.check")}
          </button>
        )}
        <div aria-live="polite">
          {empty && <div className="feedback no">{c("mark.empty")}</div>}
          {checked && (
            <div className={`feedback ${ok ? "ok" : "no"}`}>
              <b>{ok ? praise : c("mark.notQuite")}</b>
              <Html html={(ok ? "" : c("mark.answer", { words: q.t.join(", ") })) + q.why} />
              <div className="row" style={{ marginBlockStart: 10 }}>
                <span />
                <button type="button" className="btn primary" onClick={next}>
                  {c(i + 1 < MARK.length ? "mark.next" : "q.toSummary")}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
