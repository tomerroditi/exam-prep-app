import { useRef, useState } from "react";
import type { TopicTally } from "../../data/types";
import { useKit } from "./context";
import { QuestionCard } from "./QuestionCard";
import type { ActivityProps, Question } from "./types";
import { record } from "./util";

/** A round of multiple-choice questions, one at a time. `make` builds the round once. */
export default function Quiz({ make, level, onFinish, onHelp }: ActivityProps & { make: (level: number) => Question[] }) {
  const { c, helpHtml, reviewMissed } = useKit();
  const [list] = useState(() => make(level));
  const [i, setI] = useState(0);
  const [results, setResults] = useState<boolean[]>([]);
  const tally = useRef<Record<string, TopicTally>>({});
  const q = list[i];

  return (
    <>
      <div className="progress">
        {list.map((_, k) => (
          <span key={k} className={k < results.length ? (results[k] ? "ok" : "bad") : k === i ? "cur" : ""} />
        ))}
      </div>
      <div className="card">
        <div className="row">
          <div className="sub">{c("q.counter", { i: i + 1, n: list.length })}</div>
          {helpHtml && (
            <button type="button" className="btn help" onClick={() => onHelp(q.topic)}>
              {c("q.help")}
            </button>
          )}
        </div>
        <QuestionCard
          key={i}
          q={q}
          onHelp={() => onHelp(q.topic)}
          onAnswer={(ok) => {
            record(tally.current, q.topic, ok);
            setResults((r) => [...r, ok]);
          }}
          nextLabel={c(i + 1 < list.length ? "q.next" : "q.toSummary")}
          onNext={() => {
            if (i + 1 < list.length) return setI(i + 1);
            const missed = list.filter((_, k) => !results[k]);
            onFinish({ correct: results.filter(Boolean).length, total: list.length, topics: tally.current, extra: missed.length ? reviewMissed?.(missed) : undefined });
          }}
        />
      </div>
    </>
  );
}
