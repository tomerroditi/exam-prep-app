import { useRef, useState, type ReactNode } from "react";
import { Html } from "../../../components/ui";
import { c, cList } from "../../../content/referents/strings";
import type { TopicTally } from "../../../data/types";
import { usePlayFx } from "../../../rewards/PlayFx";
import type { ActivityProps } from "../../kit/types";
import { pick, record } from "../../kit/util";
import { Dots } from "./Dots";

/** Tells the round how one step went, with the explanation HTML to show. */
export type StepDone = (ok: boolean, html: string, el?: Element) => void;

/**
 * A round of steps the child answers by doing something other than picking an option: pressing
 * words, typing. Each answer is tallied under the activity's topic and explained (the author's `run`).
 */
export default function Steps<T>({ items, topic, render, onFinish, onHelp }: Pick<ActivityProps, "onFinish" | "onHelp"> & { items: T[]; topic: string; render: (item: T, done: StepDone) => ReactNode }) {
  const cheer = usePlayFx();
  const [i, setI] = useState(0);
  const [results, setResults] = useState<boolean[]>([]);
  const [feedback, setFeedback] = useState<{ ok: boolean; html: string; praise: string } | null>(null);
  const tally = useRef<Record<string, TopicTally>>({});

  const done: StepDone = (ok, html, el) => {
    if (results.length > i) return;
    if (ok) cheer.right(el);
    else cheer.wrong();
    record(tally.current, topic, ok);
    setResults((r) => [...r, ok]);
    setFeedback({ ok, html, praise: pick(cList("q.praise")) });
  };
  const next = () => {
    if (i + 1 === items.length) return onFinish({ correct: results.filter(Boolean).length, total: items.length, topics: tally.current });
    setI(i + 1);
    setFeedback(null);
  };

  return (
    <>
      <Dots total={items.length} results={results} />
      <div className="card">
        <div className="row">
          <div className="sub">{c("q.counter", { i: i + 1, n: items.length })}</div>
          <button type="button" className="btn help" onClick={() => onHelp(topic)}>
            {c("q.help")}
          </button>
        </div>
        <div key={i}>{render(items[i], done)}</div>
        <div aria-live="polite">
          {feedback && (
            <div className={`feedback ${feedback.ok ? "ok" : "no"}`}>
              <b>{feedback.ok ? feedback.praise : c("steps.notQuite")}</b>
              <Html html={feedback.html} />
              <div className="row" style={{ marginBlockStart: 8 }}>
                <span />
                <button type="button" className="btn primary" onClick={next}>
                  {c(i + 1 < items.length ? "q.next" : "q.toSummary")}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
