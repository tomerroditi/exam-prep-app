import { Fragment, useRef, useState } from "react";
import { Html } from "../../../components/ui";
import { gapsList, rootLabel, type GapPassage } from "../../../content/roots";
import { c, cList } from "../../../content/roots/strings";
import type { TopicTally } from "../../../data/types";
import { usePlayFx } from "../../../rewards/PlayFx";
import type { ActivityProps } from "../../kit/types";
import { pick, record, shuffle } from "../../kit/util";
import { Dots } from "./Dots";

const esc = (s: string) => s.replace(/[&<>"]/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[m]!);

function Passage({ x, onChecked }: { x: GapPassage; onChecked: (right: boolean[], el: Element) => void }) {
  const [words] = useState(() => shuffle([...x.ans, ...x.x]));
  const [put, setPut] = useState<(number | null)[]>(() => x.ans.map(() => null));
  const [right, setRight] = useState<boolean[] | null>(null);
  const [warn, setWarn] = useState("");
  const parts = x.p.split(/\[.+?\]/);
  const place = (n: number) => {
    const free = put.indexOf(null);
    if (free < 0) return setWarn(c("gaps.full"));
    setWarn("");
    setPut((p) => p.map((v, k) => (k === free ? n : v)));
  };
  const check = (el: Element) => {
    if (put.includes(null)) return setWarn(c("gaps.missing"));
    const oks = put.map((p, k) => words[p!] === x.ans[k]);
    setRight(oks);
    onChecked(oks, el);
  };
  return (
    <>
      <Html className="rt-prompt" html={c("gaps.prompt", { root: rootLabel(x.r) })} />
      <div className="sentence" style={{ lineHeight: 2.3 }}>
        {parts.map((text, k) => (
          <Fragment key={k}>
            {text}
            {k < x.ans.length && (
              <button
                type="button"
                className={`rt-gap${put[k] !== null ? " full" : ""}${right ? (right[k] ? " yes" : " nope") : ""}`}
                disabled={!!right}
                aria-label={put[k] === null ? c("gaps.empty", { n: k + 1 }) : undefined}
                onClick={() => setPut((p) => p.map((v, i) => (i === k ? null : v)))}
              >
                {put[k] === null ? "?" : words[put[k]!]}
              </button>
            )}
          </Fragment>
        ))}
      </div>
      <div className="rt-tiles">
        {words.map((w, n) => (
          <button key={n} type="button" className="rt-tile" disabled={!!right || put.includes(n)} onClick={() => place(n)}>
            {w}
          </button>
        ))}
      </div>
      {!right && (
        <button type="button" className="btn primary" onClick={(e) => check(e.currentTarget)}>
          {c("gaps.check")}
        </button>
      )}
      {warn && <div className="feedback no">{warn}</div>}
    </>
  );
}

/** A passage with gaps: four passages of one root each, three gaps, and two words that do not fit. */
export default function Gaps({ level, onFinish, onHelp }: ActivityProps) {
  const cheer = usePlayFx();
  const [list] = useState(() => gapsList(level));
  const [i, setI] = useState(0);
  const [counts, setCounts] = useState<number[]>([]);
  const tally = useRef<Record<string, TopicTally>>({});
  const [praise, setPraise] = useState("");
  const x = list[i];
  const checked = counts.length > i;
  const total = list.reduce((n, p) => n + p.ans.length, 0);

  const onChecked = (oks: boolean[], el: Element) => {
    oks.forEach((ok) => record(tally.current, "noun", ok));
    const n = oks.filter(Boolean).length;
    if (n === oks.length) cheer.right(el);
    else cheer.wrong();
    setPraise(pick(cList("q.praise")));
    setCounts((c) => [...c, n]);
  };
  const next = () => {
    if (i + 1 === list.length) return onFinish({ correct: counts.reduce((a, b) => a + b, 0), total, topics: tally.current });
    setI(i + 1);
  };
  const all = checked && counts[i] === x.ans.length;

  return (
    <>
      <Dots total={list.length} results={counts.map((n, k) => n === list[k].ans.length)} />
      <div className="card">
        <div className="row">
          <div className="sub">{c("gaps.counter", { i: i + 1, n: list.length })}</div>
          <button type="button" className="btn help" onClick={() => onHelp("noun")}>
            {c("q.help")}
          </button>
        </div>
        <Passage key={i} x={x} onChecked={onChecked} />
        <div aria-live="polite">
          {checked && (
            <div className={`feedback ${all ? "ok" : "no"}`}>
              <b>{all ? praise : c("gaps.someRight", { n: counts[i], of: x.ans.length })}</b>
              <Html html={esc(x.p).replace(/\[(.+?)\]/g, (_, w: string) => `<span class="hl">${w}</span>`)} />
              <Html className="rt-after" html={c("gaps.after", { root: rootLabel(x.r) })} />
              <div className="row" style={{ marginBlockStart: 8 }}>
                <span />
                <button type="button" className="btn primary" onClick={next}>
                  {c(i + 1 < list.length ? "gaps.next" : "q.toSummary")}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
