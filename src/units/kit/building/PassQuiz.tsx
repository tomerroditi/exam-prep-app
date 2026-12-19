import { Fragment, useRef, useState, type ReactNode } from "react";
import type { TopicTally } from "../../../data/types";
import { usePlayFx } from "../../../rewards/PlayFx";
import type { ActivityProps } from "../types";
import { record } from "../util";
import { useBuilding } from "./context";
import { Note } from "./widgets";

/** A multiple-choice question of a pass quiz: `correct` is the index of the right option. */
export interface PassQuestion {
  q: string;
  options: string[];
  correct: number;
  /** What the question practises: tallied for the teacher. */
  topic: string;
}

/** Points per right answer: ten questions make 100. */
const POINTS = 10;
/** Tries per question: a wrong answer can be fixed once, then the right one is shown. */
const TRIES = 2;

/**
 * A pass quiz (פיץ מעבר), as on the author's site: every question on one page, checked
 * together. A wrong answer may be changed once; after two wrong tries the right answer is shown.
 * Each right answer at the end is worth 10 points, and the building's pass mark (85 in the author's
 * buildings) opens the next floor. `fold` (the song, the texts) is shown above the questions (`first`) and
 * again after every third one, as on the author's site.
 */
export default function PassQuiz({ questions, passKey, failKey, fold, onFinish }: ActivityProps & { questions: PassQuestion[]; passKey: string; failKey: string; fold?: (first: boolean) => ReactNode }) {
  const { c, rules } = useBuilding().kit;
  const PASS = rules.pass;
  const cheer = usePlayFx();
  const [answers, setAnswers] = useState<(number | null)[]>(() => questions.map(() => null));
  const [tries, setTries] = useState<number[]>(() => questions.map(() => 0));
  const [locked, setLocked] = useState<boolean[]>(() => questions.map(() => false));
  const tally = useRef<Record<string, TopicTally>>({});

  const answered = answers.filter((a) => a !== null).length;
  const right = questions.filter((q, i) => answers[i] === q.correct).length;
  const score = right * POINTS;
  const allLocked = locked.every(Boolean);
  const anyChecked = tries.some((n) => n > 0);

  function check(el: Element) {
    const nextTries = [...tries];
    const nextLocked = [...locked];
    questions.forEach((q, i) => {
      if (nextLocked[i]) return;
      nextTries[i] += 1;
      if (answers[i] === q.correct || nextTries[i] >= TRIES) {
        nextLocked[i] = true;
        record(tally.current, q.topic, answers[i] === q.correct);
      }
    });
    setTries(nextTries);
    setLocked(nextLocked);
    if (questions.every((q, i) => answers[i] === q.correct)) cheer.right(el);
    else cheer.wrong();
  }

  return (
    <div className="card b5-quiz">
      <p>{c("pass.intro")}</p>
      {fold?.(true)}
      {questions.map((q, i) => (
        <Fragment key={i}>
          <fieldset className="b5-q">
            <legend>
              {i + 1}. {q.q}
            </legend>
            <div className={`opts ${q.options.length === 3 ? "one" : ""}`}>
              {q.options.map((o, k) => (
                <button
                  key={k}
                  type="button"
                  aria-pressed={answers[i] === k}
                  className={`opt ${answers[i] === k ? (locked[i] ? (k === q.correct ? "right" : "wrong") : "picked") : locked[i] && tries[i] >= TRIES && k === q.correct ? "right" : ""}`}
                  disabled={locked[i]}
                  onClick={() => setAnswers((old) => old.map((a, j) => (j === i ? k : a)))}
                >
                  {o}
                </button>
              ))}
            </div>
            {tries[i] > 0 && (
              <p className="sub" aria-live="polite">
                {answers[i] === q.correct ? c("check.rightBang") : locked[i] ? c("check.wrongFinal", { a: q.options[q.correct] }) : c("check.wrongRetry")}
              </p>
            )}
          </fieldset>
          {fold && i % 3 === 2 && i < questions.length - 1 && fold(false)}
        </Fragment>
      ))}
      {!allLocked ? (
        <button type="button" className="btn primary" disabled={answered < questions.length} onClick={(e) => check(e.currentTarget)}>
          {answered < questions.length ? c("check.quizLeft", { n: questions.length - answered }) : anyChecked ? c("check.checkAgain") : c("check.firstCheck")}
        </button>
      ) : (
        <>
          <Note title={c("pass.score", { n: score })} tone={score >= PASS ? "note" : "warning"}>
            {c(score >= PASS ? passKey : failKey)}
          </Note>
          <div className="footer">
            <button type="button" className="btn primary" onClick={() => onFinish({ correct: right, total: questions.length, score, topics: tally.current })}>
              {c("check.toSummary")}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
