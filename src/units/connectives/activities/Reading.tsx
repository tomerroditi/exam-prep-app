import { useRef, useState } from "react";
import { CATS, READ, categoryOf, type Category } from "../../../content/connectives";
import { c } from "../../../content/connectives/strings";
import type { TopicTally } from "../../../data/types";
import { usePlayFx } from "../../../rewards/PlayFx";
import type { ActivityProps } from "../../kit/types";
import { record, shuffle } from "../../kit/util";
import { PASS } from "../config";
import { MissedWords } from "../MissedWords";

type Part = { text: string } | { blank: number; answer: string; options: string[] };

/** Splits a passage into its text and its `[[answer|distractor|distractor]]` slots. */
function parse(passage: string): Part[] {
  let blank = 0;
  return passage.split(/(\[\[.+?\]\])/).map((piece) => {
    if (!piece.startsWith("[[")) return { text: piece };
    const options = piece.slice(2, -2).split("|");
    return { blank: blank++, answer: options[0], options: shuffle(options) };
  });
}

/** Reading and understanding: choose the connective for each slot of a passage, then answer about it. */
export default function Reading({ level, onFinish }: ActivityProps) {
  const cheer = usePlayFx();
  const passage = READ[level];
  const [parts] = useState(() => parse(passage.p));
  const [questions] = useState(() => passage.q.map((x) => ({ ...x, opts: shuffle([x.a, ...x.d]) })));
  const blanks = parts.filter((p): p is Extract<Part, { blank: number }> => "blank" in p);
  const [chosen, setChosen] = useState<string[]>(() => blanks.map(() => ""));
  const [answers, setAnswers] = useState<(string | null)[]>(() => questions.map(() => null));
  const [checked, setChecked] = useState(false);
  const [incomplete, setIncomplete] = useState(false);
  const feedback = useRef<HTMLDivElement>(null);

  const missed = blanks.filter((b) => chosen[b.blank] !== b.answer).map((b) => b.answer);
  const total = blanks.length + questions.length;
  const good = blanks.length - missed.length + questions.filter((x, i) => answers[i] === x.a).length;

  function check() {
    if (chosen.some((v) => !v) || answers.some((a) => a === null)) return setIncomplete(true);
    setIncomplete(false);
    setChecked(true);
    if ((good / total) * 100 >= PASS) cheer.right(feedback.current);
    else cheer.wrong();
    requestAnimationFrame(() => feedback.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }));
  }
  function finish() {
    // Only the connectives are tallied by group; a question about the passage has no group.
    const topics: Partial<Record<Category, TopicTally>> = {};
    for (const b of blanks) {
      const cat = categoryOf(b.answer);
      if (cat) record(topics, cat, chosen[b.blank] === b.answer);
    }
    onFinish({ correct: good, total, topics: topics as Record<string, TopicTally>, extra: <MissedWords words={missed} /> });
  }

  return (
    <>
      <div className="card">
        <h3 style={{ fontSize: 22, marginBlockEnd: 6 }}>{passage.t}</h3>
        <div className="sub">{c("read.partA")}</div>
        <div className="passage">
          {parts.map((part, i) =>
            "text" in part ? (
              <span key={i}>{part.text}</span>
            ) : (
              <select
                key={i}
                className={checked ? (chosen[part.blank] === part.answer ? "right" : "wrong") : ""}
                aria-label={c("read.blank", { n: part.blank + 1 })}
                value={chosen[part.blank]}
                disabled={checked}
                onChange={(e) => setChosen((list) => list.map((v, k) => (k === part.blank ? e.target.value : v)))}
              >
                <option value="">{c("read.choose")}</option>
                {part.options.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            ),
          )}
        </div>
      </div>
      <div className="card">
        <div className="sub">{c("read.partB")}</div>
        {questions.map((x, i) => (
          <fieldset key={i} className="cq">
            <legend>
              {i + 1}. {x.q}
            </legend>
            {x.opts.map((o) => (
              <label key={o} className={checked ? (o === x.a ? "right" : answers[i] === o ? "wrong" : "") : ""}>
                <input type="radio" name={`cq${i}`} value={o} checked={answers[i] === o} disabled={checked} onChange={() => setAnswers((list) => list.map((v, k) => (k === i ? o : v)))} /> {o}
              </label>
            ))}
          </fieldset>
        ))}
      </div>
      <div ref={feedback} aria-live="polite">
        {incomplete && <div className="card feedback no">{c("read.incomplete")}</div>}
        {checked && (
          <div className={`card feedback ${(good / total) * 100 >= PASS ? "ok" : "no"}`}>
            <b>{c("read.score", { good, total })}</b>
            {missed.length ? (
              <div>
                {c("read.missed")}
                {[...new Set(missed)].map((word, i) => (
                  <span key={word}>
                    {i > 0 && ", "}
                    <b>{word}</b> ({CATS[categoryOf(word) ?? "add"].n})
                  </span>
                ))}
              </div>
            ) : (
              <div>{c("read.allRight")}</div>
            )}
          </div>
        )}
      </div>
      <div className="footer">
        <button type="button" className="btn primary" onClick={checked ? finish : check}>
          {c(checked ? "q.toSummary" : "read.check")}
        </button>
      </div>
    </>
  );
}
