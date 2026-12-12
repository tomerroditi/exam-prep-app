import { useRef, useState } from "react";
import { c } from "../../../content/nouns/strings";
import { Content, Modal } from "../../../components/ui";
import { CONTENT_DIR, CONTENT_LOCALE } from "../../../content/nouns";
import { mixedQuestions } from "../generators";
import type { ActivityProps } from "../types";
import { record, type Tally } from "../util";
import { QuestionCard } from "../../kit/QuestionCard";

const COLORS = ["#ff5c8a", "#7b61ff", "#ff9f1c", "#2ec4b6", "#3a86ff", "#e63946", "#8ac926", "#f15bb5"];
// Three boxes for each of the four multiple-choice topics.
const BOXES = 12;

export default function Boxes({ level, onFinish, onHelp }: ActivityProps) {
  const [questions] = useState(() => mixedQuestions(level, BOXES));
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
          <Content locale={CONTENT_LOCALE} dir={CONTENT_DIR}>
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
