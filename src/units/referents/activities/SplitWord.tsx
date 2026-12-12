import { useRef, useState } from "react";
import { Html } from "../../../components/ui";
import { SPLIT, sameTwoWords } from "../../../content/referents";
import { c, cList } from "../../../content/referents/strings";
import type { TopicTally } from "../../../data/types";
import { usePlayFx } from "../../../rewards/PlayFx";
import type { ActivityProps } from "../../kit/types";
import { pick, record } from "../../kit/util";
import { Dots } from "./Dots";

/**
 * Part B: write a word with a possessive ending as two words (כדורו = הכדור שלו). What the child
 * types is checked here and never saved: only right or wrong is.
 */
export default function SplitWord({ onFinish }: ActivityProps) {
  const cheer = usePlayFx();
  const [i, setI] = useState(0);
  const [results, setResults] = useState<boolean[]>([]);
  const [typed, setTyped] = useState("");
  const [checked, setChecked] = useState(false);
  const [empty, setEmpty] = useState(false);
  const [praise, setPraise] = useState("");
  const tally = useRef<Record<string, TopicTally>>({});
  const nextButton = useRef<HTMLButtonElement>(null);

  const q = SPLIT[i];
  const ok = [q.a, ...(q.alt ?? [])].some((answer) => sameTwoWords(answer, typed));

  function check(el: Element) {
    if (checked) return;
    if (!typed.trim()) return setEmpty(true);
    setEmpty(false);
    if (ok) {
      cheer.right(el);
      setPraise(pick(cList("q.praise")));
    } else cheer.wrong();
    record(tally.current, "possessive", ok);
    setResults((r) => [...r, ok]);
    setChecked(true);
    requestAnimationFrame(() => nextButton.current?.focus());
  }
  function next() {
    if (i + 1 === SPLIT.length) return onFinish({ correct: results.filter(Boolean).length, total: SPLIT.length, topics: tally.current });
    setI(i + 1);
    setTyped("");
    setChecked(false);
  }

  return (
    <>
      <Dots total={SPLIT.length} results={results} />
      <div className="card">
        <div className="sub">{c("split.counter", { i: i + 1, n: SPLIT.length })}</div>
        <div className="prompt">{c("split.prompt")}</div>
        <Html className="tip" html={c("split.example")} />
        <div className="bigword" style={{ fontSize: 28, margin: "16px 0" }}>
          {q.pre}
          <b>{q.w}</b>
          {q.post}
        </div>
        <div className="inrow">
          <span style={{ fontSize: 22, fontWeight: 700 }}>{q.w} =</span>
          <input
            key={i}
            type="text"
            className={`text ${checked ? (ok ? "right" : "wrong") : ""}`}
            style={{ flex: 1, minInlineSize: 180 }}
            autoComplete="off"
            autoFocus
            aria-label={c("split.label", { w: q.w })}
            placeholder={c("split.placeholder")}
            value={typed}
            disabled={checked}
            onChange={(e) => {
              setEmpty(false);
              setTyped(e.target.value);
            }}
            onKeyDown={(e) => e.key === "Enter" && check(e.currentTarget)}
          />
        </div>
        {!checked && (
          <div style={{ marginBlockStart: 12 }}>
            <button type="button" className="btn primary" onClick={(e) => check(e.currentTarget)}>
              {c("split.check")}
            </button>
          </div>
        )}
        <div aria-live="polite">
          {empty && <div className="feedback no">{c("split.empty")}</div>}
          {checked && (
            <div className={`feedback ${ok ? "ok" : "no"}`}>
              <b>{ok ? praise : c("split.notQuite")}</b>
              <div>
                <b>{q.w}</b> = {q.a}
              </div>
              <div className="row" style={{ marginBlockStart: 10 }}>
                <span />
                <button ref={nextButton} type="button" className="btn primary" onClick={next}>
                  {c(i + 1 < SPLIT.length ? "q.next" : "q.toSummary")}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
