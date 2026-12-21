import { useRef, useState } from "react";
import { Html } from "../../../components/ui";
import { COMMA_SENTENCES, commaWhy } from "../../../content/punctuation";
import { c, cList } from "../../../content/punctuation/strings";
import type { TopicTally } from "../../../data/types";
import { usePlayFx } from "../../../rewards/PlayFx";
import type { ActivityProps } from "../../kit/types";
import { pick, record, shuffle } from "../../kit/util";

const esc = (s: string) => s.replace(/[&<>"]/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[m]!);

/** One sentence: its words without commas, and where a comma belongs (after word k). */
function parse(sentence: string) {
  const words = sentence.split(" ");
  return { words: words.map((w) => w.replace(/,$/, "")), need: words.map((w) => w.endsWith(",")) };
}

/**
 * Sewing commas (the author's `commaGame`): the commas fell out of six sentences. The child taps the
 * gap between two words to sew a comma there, taps again to take it out, and checks the sentence.
 */
export default function Comma({ level, onFinish, onHelp }: ActivityProps) {
  const cheer = usePlayFx();
  const [list] = useState(() => shuffle(COMMA_SENTENCES[level]).slice(0, 6));
  const [i, setI] = useState(0);
  const [on, setOn] = useState<boolean[]>([]);
  const [results, setResults] = useState<boolean[]>([]);
  const [checked, setChecked] = useState(false);
  const [empty, setEmpty] = useState(false);
  const [praise, setPraise] = useState("");
  const tally = useRef<Record<string, TopicTally>>({});
  const feedback = useRef<HTMLDivElement>(null);
  const { words, need } = parse(list[i]);
  const count = need.filter(Boolean).length;
  const ok = checked && results[i];

  const toggle = (k: number) => {
    setEmpty(false);
    setOn((v) => words.map((_, n) => (n === k ? !v[n] : Boolean(v[n]))));
  };
  const check = () => {
    if (!on.some(Boolean)) return setEmpty(true);
    const right = need.every((v, k) => v === Boolean(on[k]));
    record(tally.current, "comma", right);
    if (right) cheer.right(feedback.current);
    else cheer.wrong();
    setResults((r) => [...r, right]);
    setPraise(pick(cList("picks.praise")));
    setChecked(true);
    requestAnimationFrame(() => feedback.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }));
  };
  const next = () => {
    if (i + 1 < list.length) {
      setI(i + 1);
      setOn([]);
      setChecked(false);
      return;
    }
    onFinish({ correct: results.filter(Boolean).length, total: list.length, topics: tally.current });
  };

  return (
    <>
      <div className="progress">
        {list.map((_, k) => (
          <span key={k} className={k < results.length ? (results[k] ? "ok" : "bad") : k === i ? "cur" : ""} />
        ))}
      </div>
      <div className="card">
        <div className="row">
          <div className="sub">{c("comma.counter", { i: i + 1, n: list.length })}</div>
          <button type="button" className="btn help" onClick={() => onHelp("comma")}>
            {c("q.help")}
          </button>
        </div>
        <div style={{ fontWeight: 700, margin: "6px 0 10px" }}>
          <Html as="span" html={count === 1 ? c("comma.missingOne") : c("comma.missingMany", { n: cList("comma.counts")[count] })} />
        </div>
        <div className="sew">
          {words.map((w, k) => (
            <span key={`${i}-${k}`} style={{ display: "contents" }}>
              <span>{w}</span>
              {k < words.length - 1 && (
                <button
                  type="button"
                  className={`slot${on[k] ? " on" : ""}${checked && on[k] && need[k] ? " yes" : ""}${checked && on[k] && !need[k] ? " nope" : ""}${checked && !on[k] && need[k] ? " miss" : ""}`}
                  aria-label={c("comma.slot", { w })}
                  aria-pressed={Boolean(on[k])}
                  disabled={checked}
                  onClick={() => toggle(k)}
                >
                  {on[k] ? "," : "＋"}
                </button>
              )}
            </span>
          ))}
        </div>
        {!checked && (
          <button type="button" className="btn primary" onClick={check}>
            {c("comma.check")}
          </button>
        )}
        <div ref={feedback} aria-live="polite">
          {empty && <div className="feedback no">{c("comma.empty")}</div>}
          {checked && (
            <div className={`feedback ${ok ? "ok" : "no"}`}>
              <b>{ok ? praise : c("picks.notQuite")}</b>
              <Html className="sentence ps-small" html={esc(list[i]).replace(/,/g, '<span class="hl">,</span>')} />
              <div>{commaWhy(list[i])}</div>
              <div className="row" style={{ marginBlockStart: 8 }}>
                <span />
                <button type="button" className="btn primary" onClick={next}>
                  {c(i + 1 < list.length ? "comma.next" : "comma.toSummary")}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
