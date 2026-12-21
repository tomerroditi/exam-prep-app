import { Fragment, useRef, useState, type ReactNode } from "react";
import type { TopicTally } from "../../data/types";
import { usePlayFx } from "../../rewards/PlayFx";
import { useKit } from "./context";
import type { ActivityProps, Passage } from "./types";
import { record, shuffle } from "./util";

type Part = { text: string } | { blank: number; answer: string; options: string[] };

/** One slot of a passage, for a unit that lets the child choose in its own way instead of a select. */
export interface SlotChoice {
  /** The slot's accessible name. */
  label: string;
  options: string[];
  value: string;
  /** After the check: whether the choice was right. */
  state: "" | "right" | "wrong";
  disabled: boolean;
  onChoose: (option: string) => void;
}

/** Splits a passage into its text and its `[[answer|distractor|distractor]]` slots. */
function parse(passage: string): Part[] {
  let blank = 0;
  return passage.split(/(\[\[.+?\]\])/).map((piece) => {
    if (!piece.startsWith("[[")) return { text: piece };
    const options = piece.slice(2, -2).split("|");
    return { blank: blank++, answer: options[0], options: shuffle(options) };
  });
}

/**
 * Reading and understanding: choose the right word for each slot of a passage, answer questions
 * about it, and check everything at once. The unit's strings are under `read.*`.
 */
export default function PassageRound({
  passage,
  topicOf,
  missedNote,
  extra,
  helpTopic,
  choice,
  onFinish,
  onHelp,
}: ActivityProps & {
  passage: Passage;
  /** The topic a slot's answer is tallied under. A question about the passage is never tallied. */
  topicOf: (answer: string) => string | undefined;
  /** What to add after a missed answer in the feedback, e.g. its group. */
  missedNote?: (answer: string) => string;
  /** A review of the missed answers for the result screen. */
  extra?: (missed: string[]) => ReactNode;
  helpTopic?: string;
  /** How a slot is chosen; a select of its options when not given. */
  choice?: (slot: SlotChoice) => ReactNode;
}) {
  const { c, rules, helpHtml } = useKit();
  const cheer = usePlayFx();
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
  const passed = (good / total) * 100 >= rules.pass;

  function check() {
    if (chosen.some((v) => !v) || answers.some((a) => a === null)) return setIncomplete(true);
    setIncomplete(false);
    setChecked(true);
    if (passed) cheer.right(feedback.current);
    else cheer.wrong();
    requestAnimationFrame(() => feedback.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }));
  }
  function finish() {
    const topics: Record<string, TopicTally> = {};
    for (const b of blanks) {
      const topic = topicOf(b.answer);
      if (topic) record(topics, topic, chosen[b.blank] === b.answer);
    }
    onFinish({ correct: good, total, topics, extra: missed.length ? extra?.(missed) : undefined });
  }

  return (
    <>
      <div className="card">
        <div className="row">
          <h3 style={{ fontSize: 22, marginBlockEnd: 6 }}>{passage.t}</h3>
          {helpHtml && helpTopic && (
            <button type="button" className="btn help" onClick={() => onHelp(helpTopic)}>
              {c("q.help")}
            </button>
          )}
        </div>
        <div className="sub">{c("read.partA")}</div>
        <div className="passage">
          {parts.map((part, i) =>
            "text" in part ? (
              <span key={i}>{part.text}</span>
            ) : choice ? (
              <Fragment key={i}>
                {choice({
                  label: c("read.blank", { n: part.blank + 1 }),
                  options: part.options,
                  value: chosen[part.blank],
                  state: checked ? (chosen[part.blank] === part.answer ? "right" : "wrong") : "",
                  disabled: checked,
                  onChoose: (v) => setChosen((list) => list.map((x, k) => (k === part.blank ? v : x))),
                })}
              </Fragment>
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
      {questions.length > 0 && (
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
      )}
      <div ref={feedback} aria-live="polite">
        {incomplete && <div className="card feedback no">{c("read.incomplete")}</div>}
        {checked && (
          <div className={`card feedback ${passed ? "ok" : "no"}`}>
            <b>{c("read.score", { good, total })}</b>
            {missed.length ? (
              <div>
                {c("read.missed")}
                {[...new Set(missed)].map((word, i) => (
                  <span key={word}>
                    {i > 0 && ", "}
                    <b>{word}</b>
                    {missedNote ? ` ${missedNote(word)}` : ""}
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
