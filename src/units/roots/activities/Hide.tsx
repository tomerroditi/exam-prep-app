import { useRef, useState } from "react";
import { Html } from "../../../components/ui";
import { hideList, rootLabel, type HiddenFamily } from "../../../content/roots";
import { c, cList } from "../../../content/roots/strings";
import type { TopicTally } from "../../../data/types";
import { usePlayFx } from "../../../rewards/PlayFx";
import type { ActivityProps } from "../../kit/types";
import { pick, record } from "../../kit/util";
import { Dots } from "./Dots";

const FIND = 4;

function Hunt({ x, onChecked }: { x: HiddenFamily; onChecked: (found: number, el: Element) => void }) {
  const tokens = x.p.split(" ");
  const [on, setOn] = useState<boolean[]>(() => tokens.map(() => false));
  const [checked, setChecked] = useState(false);
  const [warn, setWarn] = useState("");
  const count = on.filter(Boolean).length;
  const press = (k: number) => {
    if (!on[k] && count === FIND) return setWarn(c("hide.tooMany"));
    setWarn("");
    setOn((o) => o.map((v, i) => (i === k ? !v : v)));
  };
  const check = (el: Element) => {
    if (count !== FIND) return setWarn(c("hide.need", { n: count }));
    setChecked(true);
    onChecked(tokens.filter((t, k) => t.includes("[") && on[k]).length, el);
  };
  return (
    <>
      <div className="rt-prompt">{c("hide.prompt", { n: count })}</div>
      <div className="rt-hunt">
        {tokens.map((t, k) => {
          const target = t.includes("[");
          const cls = checked ? (target ? (on[k] ? " yes" : " miss") : on[k] ? " nope" : "") : on[k] ? " on" : "";
          return (
            <span key={k}>
              <button type="button" className={`rt-hw${cls}`} disabled={checked} aria-pressed={on[k]} onClick={() => press(k)}>
                {t.replace(/[[\]]/g, "")}
              </button>{" "}
            </span>
          );
        })}
      </div>
      {!checked && (
        <button type="button" className="btn primary" onClick={(e) => check(e.currentTarget)}>
          {c("hide.check")}
        </button>
      )}
      {warn && <div className="feedback no">{warn}</div>}
    </>
  );
}

/** A hidden family: three passages, each hiding four words of one family. */
export default function Hide({ level, onFinish, onHelp }: ActivityProps) {
  const cheer = usePlayFx();
  const [list] = useState(() => hideList(level));
  const [i, setI] = useState(0);
  const [found, setFound] = useState<number[]>([]);
  const [praise, setPraise] = useState("");
  const tally = useRef<Record<string, TopicTally>>({});
  const x = list[i];
  const checked = found.length > i;

  const onChecked = (n: number, el: Element) => {
    record(tally.current, "fam", n === FIND);
    if (n === FIND) cheer.right(el);
    else cheer.wrong();
    setPraise(pick(cList("q.praise")));
    setFound((f) => [...f, n]);
  };
  const next = () => {
    if (i + 1 === list.length) return onFinish({ correct: found.reduce((a, b) => a + b, 0), total: list.length * FIND, topics: tally.current });
    setI(i + 1);
  };

  return (
    <>
      <Dots total={list.length} results={found.map((n) => n === FIND)} />
      <div className="card">
        <div className="row">
          <div className="sub">{c("gaps.counter", { i: i + 1, n: list.length })}</div>
          <button type="button" className="btn help" onClick={() => onHelp("fam")}>
            {c("q.help")}
          </button>
        </div>
        <Hunt key={i} x={x} onChecked={onChecked} />
        <div aria-live="polite">
          {checked && (
            <div className={`feedback ${found[i] === FIND ? "ok" : "no"}`}>
              <b>{found[i] === FIND ? praise : c("hide.found", { n: found[i] })}</b>
              <Html html={c("hide.after", { words: x.ans.join(", "), root: rootLabel(x.r) })} />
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
