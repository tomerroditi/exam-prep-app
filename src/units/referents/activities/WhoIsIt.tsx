import { useRef, useState } from "react";
import { Html } from "../../../components/ui";
import { WHO, clean } from "../../../content/referents";
import { c, cList } from "../../../content/referents/strings";
import type { TopicTally } from "../../../data/types";
import { usePlayFx } from "../../../rewards/PlayFx";
import type { ActivityProps } from "../../kit/types";
import { pick, record, shuffle, useTimers } from "../../kit/util";
import { ROUND } from "../config";
import { Dots } from "./Dots";

/**
 * "Who is it?": a referent is marked in a sentence; press the word it means. The child keeps
 * trying until they find it, and the question counts as right only on the first try.
 */
export default function WhoIsIt({ onFinish }: ActivityProps) {
  const cheer = usePlayFx();
  const after = useTimers();
  const [list] = useState(() => shuffle(WHO).slice(0, ROUND));
  const [i, setI] = useState(0);
  const [results, setResults] = useState<boolean[]>([]);
  const [tries, setTries] = useState(0);
  const [wrong, setWrong] = useState<number | null>(null);
  const [praise, setPraise] = useState("");
  const tally = useRef<Record<string, TopicTally>>({});

  const q = list[i];
  const words = q.s.split(" ");
  const referent = clean(words[q.m]);
  const found = results.length > i;
  const firstTry = found && results[i];

  function press(k: number, el: Element) {
    if (found) return;
    if (!q.a.includes(k)) {
      cheer.wrong();
      setTries(tries + 1);
      setWrong(k);
      return after(() => setWrong((now) => (now === k ? null : now)), 700);
    }
    const ok = tries === 0;
    if (ok) {
      cheer.right(el);
      setPraise(pick(cList("q.praise")));
    }
    record(tally.current, "refer", ok);
    setResults((r) => [...r, ok]);
  }
  function next() {
    if (i + 1 === list.length) return onFinish({ correct: results.filter(Boolean).length, total: list.length, topics: tally.current });
    setI(i + 1);
    setTries(0);
    setWrong(null);
  }

  return (
    <>
      <Dots total={list.length} results={results} />
      <div className="card">
        <div className="sub">{c("q.counter", { i: i + 1, n: list.length })}</div>
        <Html className="prompt" html={c("who.prompt", { w: referent })} />
        <div className="sentence">
          {words.map((word, k) => (
            <span key={k}>
              {k === q.m ? (
                <span className="hl">{word}</span>
              ) : (
                <button type="button" className={`tok ${found && q.a.includes(k) ? "right" : wrong === k ? "wrong" : ""}`} disabled={found} onClick={(e) => press(k, e.currentTarget)}>
                  {word}
                </button>
              )}{" "}
            </span>
          ))}
        </div>
        <div aria-live="polite">
          {found ? (
            <div className={`feedback ${firstTry ? "ok" : "no"}`}>
              <b>{firstTry ? praise : c("who.found")}</b>
              <div>{q.why}</div>
              <div className="row" style={{ marginBlockStart: 10 }}>
                <span />
                <button type="button" className="btn primary" onClick={next}>
                  {c(i + 1 < list.length ? "q.next" : "q.toSummary")}
                </button>
              </div>
            </div>
          ) : (
            tries > 0 && (
              <div className="feedback no">
                <b>{c("who.notThis")}</b>
                <div>{c("who.tryAgain", { w: referent })}</div>
              </div>
            )
          )}
        </div>
      </div>
    </>
  );
}
