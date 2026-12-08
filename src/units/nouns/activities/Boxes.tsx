import { useRef, useState } from "react";
import { c } from "../../../content/nouns/strings";
import { Content, Modal } from "../../../components/ui";
import { GENERATORS } from "../generators";
import type { ActivityProps, Question } from "../types";
import { record, shuffle, type Tally } from "../util";
import { QuestionCard } from "./QuestionCard";

const COLORS = ["#ff5c8a", "#7b61ff", "#ff9f1c", "#2ec4b6", "#3a86ff", "#e63946", "#8ac926", "#f15bb5"];
const PER_TOPIC = 3;

function buildQuestions(level: number): Question[] {
  const seen = new Set<string>();
  const take = (list: Question[]) => list.filter((q) => !seen.has(q.key) && seen.add(q.key)).slice(0, PER_TOPIC);
  return shuffle([...take(GENERATORS.isnoun(level)), ...take(GENERATORS.gender(level)), ...take(GENERATORS.plural(level)), ...take(GENERATORS.kind(level))]);
}

export default function Boxes({ level, onFinish, onHelp }: ActivityProps) {
  const [questions] = useState(() => buildQuestions(level));
  const [results, setResults] = useState<(boolean | null)[]>(() => questions.map(() => null));
  const [openBox, setOpenBox] = useState<number | null>(null);
  const tally = useRef<Tally>({});
  const correct = results.filter((r) => r === true).length;
  const closed = results.filter((r) => r === null).length;

  return (
    <div className="card">
      <div>
        <b>{c("boxes.prompt")}</b>
        <div className="sub">{c("boxes.hint")}</div>
      </div>
      <div className="hud">
        <div>
          ✅ <span>{correct}</span>
          <small>{c("boxes.right")}</small>
        </div>
        <div>
          🎁 <span>{closed}</span>
          <small>{c("boxes.closed")}</small>
        </div>
      </div>
      <div className="boxes">
        {questions.map((_, k) => {
          const r = results[k];
          return (
            <button key={k} type="button" className={`box ${r === true ? "okb" : r === false ? "nob" : ""}`} style={{ ["--b" as string]: COLORS[k % COLORS.length] }} disabled={r !== null} onClick={() => setOpenBox(k)}>
              <span>{r === null ? k + 1 : r ? "✓" : "✗"}</span>
            </button>
          );
        })}
      </div>
      {openBox !== null && (
        <Modal wide>
          <Content>
            <div className="row">
              <span className="tag">{c("boxes.box", { k: openBox + 1 })}</span>
              <button type="button" className="btn help" onClick={() => onHelp(questions[openBox].topic)}>
                {c("q.help")}
              </button>
            </div>
            <QuestionCard
              q={questions[openBox]}
              onHelp={() => onHelp(questions[openBox].topic)}
              onAnswer={(ok) => {
                record(tally.current, questions[openBox].topic, ok);
                setResults((prev) => prev.map((r, k) => (k === openBox ? ok : r)));
              }}
              nextLabel={c(closed === 0 ? "q.toSummary" : "boxes.nextBox")}
              onNext={() => {
                setOpenBox(null);
                if (closed === 0) onFinish({ correct, total: questions.length, topics: tally.current });
              }}
            />
          </Content>
        </Modal>
      )}
    </div>
  );
}
