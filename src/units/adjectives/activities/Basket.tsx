import { Fragment, useRef, useState } from "react";
import { Html } from "../../../components/ui";
import { BASKET, basketBag, basketSlots, formWhy } from "../../../content/adjectives";
import { c, cList } from "../../../content/adjectives/strings";
import type { TopicTally } from "../../../data/types";
import { usePlayFx } from "../../../rewards/PlayFx";
import type { ActivityProps } from "../../kit/types";
import { pick, record, shuffle } from "../../kit/util";

/** A paragraph as text and holes, numbered in order. */
function pieces(p: string) {
  let n = 0;
  return p.split(/(\{.+?\})/).filter(Boolean).map((piece) => (piece.startsWith("{") ? { hole: n++, word: piece.slice(1, -1) } : { text: piece }));
}

/**
 * The basket of descriptions (the author's `basketGame`): a paragraph's adjectives fell into a basket. The child taps
 * an empty square, then the word that belongs there, and checks the whole paragraph. Above the easy
 * level the basket holds two forms too many. Two paragraphs a round; every word counts.
 */
export default function Basket({ level, onFinish, onHelp }: ActivityProps) {
  const cheer = usePlayFx();
  const [list] = useState(() => shuffle(BASKET[level]).slice(0, 2));
  const total = list.reduce((n, x) => n + basketSlots(x.p).length, 0);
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
  const slots = basketSlots(para.p);
  const { put, bag, cur } = state;

  function fresh(k: number) {
    const sl = basketSlots(list[k].p);
    return { put: sl.map(() => -1), bag: basketBag(level, sl), cur: 0 };
  }
  const tapHole = (k: number) => {
    setNote("");
    setState((s) => ({ ...s, put: s.put.map((v, n) => (n === k ? -1 : v)), cur: k }));
  };
  const tapChip = (n: number) => {
    if (cur < 0) return setNote(c("basket.full"));
    setNote("");
    const next = put.map((v, k) => (k === cur ? n : v));
    let q = next.findIndex((v, k) => v < 0 && k > cur);
    if (q < 0) q = next.indexOf(-1);
    setState({ ...state, put: next, cur: q });
  };
  const check = () => {
    const left = put.filter((v) => v < 0).length;
    if (left) return setNote(left === 1 ? c("basket.emptyOne") : c("basket.emptyMany", { n: left }));
    setNote("");
    const okk = slots.map((a, k) => bag[put[k]] === a);
    const g = okk.filter(Boolean).length;
    const all = g === slots.length;
    okk.forEach((o) => record(tally.current, "agree", o));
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
    onFinish({ correct: good, total, topics: tally.current, extra: <Html className="tip green rt-review" html={c("basket.review", { good, total })} /> });
  };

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
          <div className="sub">{c("basket.counter", { i: i + 1, n: list.length })}</div>
          <button type="button" className="btn help" onClick={() => onHelp("agree")}>
            {c("q.help")}
          </button>
        </div>
        <h3 style={{ margin: "4px 0 8px" }}>🧺 {para.t}</h3>
        <div className="storm gn-storm">
          {pieces(para.p).map((piece, m) =>
            "text" in piece ? (
              <Fragment key={`${i}-${m}`}>{piece.text}</Fragment>
            ) : (
              <button
                key={`${i}-${m}`}
                type="button"
                className={`gn-hole${put[piece.hole] >= 0 ? " full" : ""}${!checked && piece.hole === cur ? " cur" : ""}${checked ? (checked[piece.hole] ? " yes" : " nope") : ""}`}
                aria-label={put[piece.hole] >= 0 ? `${c("basket.slot", { n: piece.hole + 1 })}: ${bag[put[piece.hole]]}` : c("basket.slot", { n: piece.hole + 1 })}
                disabled={Boolean(checked)}
                onClick={() => tapHole(piece.hole)}
              >
                {put[piece.hole] >= 0 ? bag[put[piece.hole]] : ""}
              </button>
            ),
          )}
        </div>
        {!checked && (
          <div className="bag">
            <div style={{ fontWeight: 700, marginBlockEnd: 8 }}>{c("basket.bag")}</div>
            <div className="ps-chips">
              {bag.map((b, n) => {
                const used = put.includes(n);
                return (
                  <button key={`${i}-${n}`} type="button" className={`gn-chip${used ? " used" : ""}`} disabled={used} onClick={() => tapChip(n)}>
                    {b}
                  </button>
                );
              })}
            </div>
            {level > 0 && (
              <div className="sub" style={{ marginBlockStart: 8 }}>
                {c("basket.spare")}
              </div>
            )}
            <button type="button" className="btn primary" style={{ marginBlockStart: 12 }} onClick={check}>
              {c("basket.check")}
            </button>
          </div>
        )}
        <div ref={feedback} aria-live="polite">
          {note && <div className="feedback no">{note}</div>}
          {checked && (
            <div className={`feedback ${all ? "ok" : "no"}`}>
              <b>{all ? `${praise} ${c("basket.allRight")}` : c("basket.partial", { g: checked.filter(Boolean).length, n: slots.length })}</b>
              <div className="storm gn-storm" style={{ margin: "10px 0" }}>
                {pieces(para.p).map((piece, m) =>
                  "text" in piece ? (
                    <Fragment key={m}>{piece.text}</Fragment>
                  ) : (
                    <b key={m} className={`fx${checked[piece.hole] ? "" : " er"}`}>
                      {piece.word}
                    </b>
                  ),
                )}
              </div>
              {slots
                .filter((_, k) => !checked[k])
                .map((a, k) => (
                  <Html key={k} className="ps-why" html={`• ${formWhy(a)}`} />
                ))}
              <div className="row" style={{ marginBlockStart: 10 }}>
                <span />
                <button type="button" className="btn primary" onClick={next}>
                  {c(i + 1 < list.length ? "basket.next" : "basket.toSummary")}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
