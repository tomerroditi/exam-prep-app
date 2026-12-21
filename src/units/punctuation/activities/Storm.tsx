import { Fragment, useRef, useState } from "react";
import { Html } from "../../../components/ui";
import { kindWhy, signColor, signHtml, signName, STORM, stormSlots } from "../../../content/punctuation";
import { c, cList } from "../../../content/punctuation/strings";
import type { TopicTally } from "../../../data/types";
import { usePlayFx } from "../../../rewards/PlayFx";
import type { ActivityProps } from "../../kit/types";
import { pick, record, shuffle } from "../../kit/util";

const SLOT = /(\{.+?\|\w\})/;

/** A paragraph as words (each kept on one line), and each word as text and holes, numbered in order. */
function words(p: string) {
  let n = 0;
  return p.split(" ").map((w) => w.split(SLOT).filter(Boolean).map((piece) => (SLOT.test(piece) ? { hole: n++, sign: piece.slice(1, piece.lastIndexOf("|")) } : { text: piece })));
}

/**
 * Storm in a paragraph (the author's `stormGame`): the wind blew a paragraph's signs into a bag. The
 * child taps an empty square, then the sign that belongs there, and checks the whole paragraph. At the
 * hard level the bag holds two signs too many. Two paragraphs a round; every sign counts.
 */
export default function Storm({ level, onFinish, onHelp }: ActivityProps) {
  const cheer = usePlayFx();
  const [list] = useState(() => shuffle(STORM[level]).slice(0, 2));
  const total = list.reduce((n, x) => n + stormSlots(x.p).length, 0);
  const [i, setI] = useState(0);
  const [state, setState] = useState(() => fresh(0));
  const [good, setGood] = useState(0);
  const [results, setResults] = useState<boolean[]>([]);
  const [checked, setChecked] = useState<boolean[] | null>(null);
  const [note, setNote] = useState("");
  const [praise, setPraise] = useState("");
  const tally = useRef<Record<string, TopicTally>>({});
  const feedback = useRef<HTMLDivElement>(null);
  const para = list[i];
  const slots = stormSlots(para.p);
  const { put, bag, cur } = state;

  function fresh(k: number) {
    const sl = stormSlots(list[k].p);
    return { put: sl.map(() => -1), bag: shuffle([...sl.map((z) => z.a), ...(level === 2 ? ["?", ":"] : [])]), cur: 0 };
  }
  const tapHole = (k: number) => {
    setNote("");
    setState((s) => ({ ...s, put: s.put.map((v, n) => (n === k ? -1 : v)), cur: k }));
  };
  const tapChip = (n: number) => {
    if (cur < 0) return setNote(c("storm.full"));
    setNote("");
    const next = put.map((v, k) => (k === cur ? n : v));
    let q = next.findIndex((v, k) => v < 0 && k > cur);
    if (q < 0) q = next.indexOf(-1);
    setState({ ...state, put: next, cur: q });
  };
  const check = () => {
    const left = put.filter((v) => v < 0).length;
    if (left) return setNote(left === 1 ? c("storm.emptyOne") : c("storm.emptyMany", { n: left }));
    setNote("");
    const okk = slots.map((z, k) => bag[put[k]] === z.a);
    const g = okk.filter(Boolean).length;
    const all = g === slots.length;
    okk.forEach((o) => record(tally.current, "all", o));
    if (all) cheer.right(feedback.current);
    else cheer.wrong();
    setGood((x) => x + g);
    setResults((r) => [...r, all]);
    setPraise(pick(cList("picks.praise")));
    setChecked(okk);
    requestAnimationFrame(() => feedback.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }));
  };
  const next = () => {
    if (i + 1 < list.length) {
      setI(i + 1);
      setState(fresh(i + 1));
      setChecked(null);
      return;
    }
    onFinish({ correct: good, total, topics: tally.current, extra: <Html className="tip green rt-review" html={c("storm.review", { good, total })} /> });
  };

  // The kinds of the signs missed, each explained once.
  const why = checked ? slots.filter((_, k) => !checked[k]).filter((z, k, a) => a.findIndex((y) => y.k === z.k) === k) : [];
  const all = checked?.every(Boolean);

  return (
    <>
      <div className="progress">
        {list.map((_, k) => (
          <span key={k} className={k < results.length ? (results[k] ? "ok" : "bad") : k === i ? "cur" : ""} />
        ))}
      </div>
      <div className="card">
        <div className="row">
          <div className="sub">{c("storm.counter", { i: i + 1, n: list.length })}</div>
          <button type="button" className="btn help" onClick={() => onHelp("all")}>
            {c("q.help")}
          </button>
        </div>
        <h3 style={{ margin: "4px 0 8px" }}>🌪️ {para.t}</h3>
        <div className="storm">
          {words(para.p).map((w, n) => (
            <Fragment key={`${i}-${n}`}>
              {n > 0 && " "}
              <span className="nw">
                {w.map((piece, m) =>
                  "text" in piece ? (
                    <Fragment key={m}>{piece.text}</Fragment>
                  ) : (
                    <button
                      key={m}
                      type="button"
                      className={`ps-hole${put[piece.hole] >= 0 ? " full" : ""}${!checked && piece.hole === cur ? " cur" : ""}${checked ? (checked[piece.hole] ? " yes" : " nope") : ""}`}
                      style={put[piece.hole] >= 0 ? { background: signColor(bag[put[piece.hole]]) } : undefined}
                      aria-label={put[piece.hole] >= 0 ? `${c("storm.slot", { n: piece.hole + 1 })}: ${signName(bag[put[piece.hole]])}` : c("storm.slot", { n: piece.hole + 1 })}
                      disabled={Boolean(checked)}
                      onClick={() => tapHole(piece.hole)}
                    >
                      {put[piece.hole] >= 0 ? bag[put[piece.hole]] : ""}
                    </button>
                  ),
                )}
              </span>
            </Fragment>
          ))}
        </div>
        {!checked && (
          <div className="bag">
            <div style={{ fontWeight: 700, marginBlockEnd: 8 }}>{c("storm.bag")}</div>
            <div className="ps-chips">
              {bag.map((b, n) => {
                const used = put.includes(n);
                return (
                  <button
                    key={`${i}-${n}`}
                    type="button"
                    className={`chip2${used ? " used" : ""}`}
                    style={{ background: signColor(b), transform: `rotate(${((n * 37) % 17) - 8}deg)` }}
                    aria-label={signName(b)}
                    disabled={used}
                    onClick={() => tapChip(n)}
                  >
                    {b}
                  </button>
                );
              })}
            </div>
            {level === 2 && (
              <div className="sub" style={{ marginBlockStart: 8 }}>
                {c("storm.spare")}
              </div>
            )}
            <button type="button" className="btn primary" style={{ marginBlockStart: 12 }} onClick={check}>
              {c("storm.check")}
            </button>
          </div>
        )}
        <div ref={feedback} aria-live="polite">
          {note && <div className="feedback no">{note}</div>}
          {checked && (
            <div className={`feedback ${all ? "ok" : "no"}`}>
              <b>{all ? `${praise} ${c("storm.allRight")}` : c("storm.partial", { g: checked.filter(Boolean).length, n: slots.length })}</b>
              <div className="storm" style={{ margin: "10px 0" }}>
                {words(para.p).map((w, n) => (
                  <Fragment key={n}>
                    {n > 0 && " "}
                    <span className="nw">
                      {w.map((piece, m) =>
                        "text" in piece ? (
                          <Fragment key={m}>{piece.text}</Fragment>
                        ) : (
                          <b key={m} className={`fx${checked[piece.hole] ? "" : " er"}`}>
                            {piece.sign}
                          </b>
                        ),
                      )}
                    </span>
                  </Fragment>
                ))}
              </div>
              {why.map((z) => (
                <Html key={z.k} className="ps-why" html={`${signHtml(z.a)} <b>${signName(z.a)}:</b> ${kindWhy(z.k)}`} />
              ))}
              <div className="row" style={{ marginBlockStart: 10 }}>
                <span />
                <button type="button" className="btn primary" onClick={next}>
                  {c(i + 1 < list.length ? "storm.next" : "storm.toSummary")}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
