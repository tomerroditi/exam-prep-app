import { useRef, useState } from "react";
import { c } from "../../../content/nouns/strings";
import { GENERATORS, type QuizId } from "../generators";
import type { ActivityProps } from "../types";
import { record, type Tally } from "../util";
import { QuestionCard } from "./QuestionCard";

export default function Quiz({ quizId, level, onFinish, onHelp }: ActivityProps & { quizId: QuizId }) {
  const [list] = useState(() => GENERATORS[quizId](level));
  const [i, setI] = useState(0);
  const [results, setResults] = useState<boolean[]>([]);
  const tally = useRef<Tally>({});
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
          <button type="button" className="btn help" onClick={() => onHelp(q.topic)}>
            {c("q.help")}
          </button>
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
            if (i + 1 < list.length) setI(i + 1);
            else onFinish({ correct: results.filter(Boolean).length, total: list.length, topics: tally.current });
          }}
        />
      </div>
    </>
  );
}
