// Practice that sits on a floor's page, between the lessons and the open questions, as on the
// author's sites: a worksheet of choices, a few multiple-choice questions, a "pick two", an order
// game. Each check is saved as an attempt of its task (with its topic tally) so the teacher sees
// it, without leaving the page. In a teacher's preview nothing is saved.
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { usePreview, useRecordAttempt } from "../../../app/session";
import { Html } from "../../../components/ui";
import type { Session } from "../../../data";
import type { TopicTally } from "../../../data/types";
import { usePlayFx } from "../../../rewards/PlayFx";
import { record } from "../util";
import { buildingActivity, useBuilding } from "./context";
import { Note } from "./widgets";

interface PracticeProps {
  /** The task the checks are saved under: one of the building's activities. */
  id: string;
  session: Session;
}

/** Saves one check of a page task: how many were right, and the topic tally. */
function useSaveCheck({ id, session }: PracticeProps) {
  const def = useBuilding();
  const save = useRecordAttempt(session);
  const level = buildingActivity(def, id).floor;
  return {
    saved: save.isSuccess,
    failed: save.isError,
    save: (correct: number, total: number, topics: Record<string, TopicTally>) => save.mutate({ unitId: def.kit.id, activityId: id, level, score: Math.round((correct / total) * 100), correct, total, topics }),
    reset: () => save.reset(),
  };
}

function Saved({ saved, failed }: { saved: boolean; failed: boolean }) {
  const { c } = useBuilding().kit;
  const { t } = useTranslation();
  const preview = usePreview();
  if (preview) return saved ? <p className="sub">{t("preview.notSaved")}</p> : null;
  if (failed) return <p className="sub">{c("finish.saveFailed")}</p>;
  return saved ? <p className="sub">{c("finish.saved")}</p> : null;
}

/** The result of a worksheet or a set of questions: all right, or some right and why to look again. */
function Result({ right, total, someBodyKey, onAgain }: { right: number; total: number; someBodyKey: string; onAgain: () => void }) {
  const { c } = useBuilding().kit;
  return (
    <>
      {right === total ? (
        <Note title={c("check.allRight", { n: right, total })}>{c("check.allRightBody")}</Note>
      ) : (
        <Note title={c("check.someRight", { n: right, total })} tone="warning">
          {c(someBodyKey)}
        </Note>
      )}
      <button type="button" className="btn" onClick={onAgain}>
        {c("practice.again")}
      </button>
    </>
  );
}

export interface ChoiceRow {
  key: string;
  label: string;
  correct: string;
}

/** A worksheet: for each row the child picks one of the same few options, then checks them all. */
export function ChoiceSheet({ rows, options, topic, ...props }: PracticeProps & { rows: ChoiceRow[]; options: string[]; topic: string }) {
  const { c } = useBuilding().kit;
  const cheer = usePlayFx();
  const check = useSaveCheck(props);
  const [ans, setAns] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);
  const answered = rows.filter((r) => ans[r.key] !== undefined).length;
  const right = rows.filter((r) => ans[r.key] === r.correct).length;

  function onCheck(el: Element) {
    const tally: Record<string, TopicTally> = {};
    rows.forEach((r) => record(tally, topic, ans[r.key] === r.correct));
    if (right === rows.length) cheer.right(el);
    else cheer.wrong();
    check.save(right, rows.length, tally);
    setChecked(true);
  }

  return (
    <div className="b5-sheet">
      {rows.map((r) => (
        <fieldset key={r.key} className="b5-q b5-ws-row">
          {/* The author's labels may bold a word (<b>); they are repo content, never user input. */}
          <legend>
            <Html as="span" html={r.label} />
          </legend>
          <div className={`opts ${options.length === 3 ? "one" : ""}`}>
            {options.map((o) => (
              <button
                key={o}
                type="button"
                aria-pressed={ans[r.key] === o}
                className={`opt ${ans[r.key] === o ? (checked ? (o === r.correct ? "right" : "wrong") : "picked") : checked && o === r.correct ? "right" : ""}`}
                disabled={checked}
                onClick={() => setAns((old) => ({ ...old, [r.key]: o }))}
              >
                {o}
              </button>
            ))}
          </div>
          {checked && <p className="sub">{ans[r.key] === r.correct ? c("check.right") : c("check.answerIs", { a: r.correct })}</p>}
        </fieldset>
      ))}
      {!checked ? (
        <button type="button" className="btn primary" disabled={answered < rows.length} onClick={(e) => onCheck(e.currentTarget)}>
          {answered < rows.length ? c("check.left", { n: rows.length - answered }) : c("check.check")}
        </button>
      ) : (
        <Result
          right={right}
          total={rows.length}
          someBodyKey="check.someRightBody"
          onAgain={() => {
            setAns({});
            setChecked(false);
            check.reset();
          }}
        />
      )}
      <Saved saved={check.saved} failed={check.failed} />
    </div>
  );
}

export interface ChoiceQuestion {
  q: string;
  options: string[];
  correct: number;
}

/** A few multiple-choice questions on the page, checked together. `labels` name them ("שאלה 6"). */
export function PracticeMC({ questions, labels, topic, ...props }: PracticeProps & { questions: ChoiceQuestion[]; labels: string[]; topic: string }) {
  const { c } = useBuilding().kit;
  const cheer = usePlayFx();
  const check = useSaveCheck(props);
  const [answers, setAnswers] = useState<(number | null)[]>(() => questions.map(() => null));
  const [checked, setChecked] = useState(false);
  const answered = answers.filter((a) => a !== null).length;
  const right = questions.filter((q, i) => answers[i] === q.correct).length;

  function onCheck(el: Element) {
    const tally: Record<string, TopicTally> = {};
    questions.forEach((q, i) => record(tally, topic, answers[i] === q.correct));
    if (right === questions.length) cheer.right(el);
    else cheer.wrong();
    check.save(right, questions.length, tally);
    setChecked(true);
  }

  return (
    <div className="b5-sheet">
      {questions.map((q, i) => (
        <fieldset key={q.q} className="b5-q">
          <legend>{c("practice.label", { label: labels[i], q: q.q })}</legend>
          <div className={`opts ${q.options.length === 3 ? "one" : ""}`}>
            {q.options.map((o, k) => (
              <button
                key={o}
                type="button"
                aria-pressed={answers[i] === k}
                className={`opt ${answers[i] === k ? (checked ? (k === q.correct ? "right" : "wrong") : "picked") : checked && k === q.correct ? "right" : ""}`}
                disabled={checked}
                onClick={() => setAnswers((old) => old.map((a, j) => (j === i ? k : a)))}
              >
                {o}
              </button>
            ))}
          </div>
          {checked && <p className="sub">{answers[i] === q.correct ? c("check.right") : c("check.answerIs", { a: q.options[q.correct] })}</p>}
        </fieldset>
      ))}
      {!checked ? (
        <button type="button" className="btn primary" disabled={answered < questions.length} onClick={(e) => onCheck(e.currentTarget)}>
          {answered < questions.length ? c("check.left", { n: questions.length - answered }) : c("check.check")}
        </button>
      ) : (
        <Result
          right={right}
          total={questions.length}
          someBodyKey="practice.mcSomeBody"
          onAgain={() => {
            setAnswers(questions.map(() => null));
            setChecked(false);
            check.reset();
          }}
        />
      )}
      <Saved saved={check.saved} failed={check.failed} />
    </div>
  );
}

export interface MultiQuestion {
  q: string;
  options: string[];
  /** The indexes of every right option: the child picks exactly that many. */
  correct: number[];
}

/** "Pick the two right answers": right only when exactly the right options are picked. */
export function MultiSelect({ item, topic, ...props }: PracticeProps & { item: MultiQuestion; topic: string }) {
  const { c } = useBuilding().kit;
  const cheer = usePlayFx();
  const check = useSaveCheck(props);
  const [picked, setPicked] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);
  const isRight = picked.length === item.correct.length && item.correct.every((k) => picked.includes(k));
  const toggle = (k: number) => setPicked((old) => (old.includes(k) ? old.filter((x) => x !== k) : [...old, k]));

  return (
    <fieldset className="b5-q">
      <legend>{item.q}</legend>
      <div className="b5-ms-row">
        {item.options.map((o, k) => (
          <button key={o} type="button" className={`opt ${picked.includes(k) ? (checked ? (item.correct.includes(k) ? "right" : "wrong") : "picked") : ""}`} aria-pressed={picked.includes(k)} disabled={checked} onClick={() => toggle(k)}>
            {picked.includes(k) ? "☑" : "☐"} {o}
          </button>
        ))}
      </div>
      {!checked ? (
        <button
          type="button"
          className="btn primary"
          disabled={picked.length !== item.correct.length}
          onClick={(e) => {
            if (isRight) cheer.right(e.currentTarget);
            else cheer.wrong();
            check.save(isRight ? 1 : 0, 1, { [topic]: { ok: isRight ? 1 : 0, bad: isRight ? 0 : 1 } });
            setChecked(true);
          }}
        >
          {picked.length !== item.correct.length ? c("practice.pickN", { n: item.correct.length }) : c("practice.check")}
        </button>
      ) : (
        <>
          <p className="sub" aria-live="polite">
            {isRight ? c("practice.multiRight") : c("practice.multiWrong", { list: item.correct.map((k) => item.options[k]).join(" • ") })}
          </p>
          <button
            type="button"
            className="btn"
            onClick={() => {
              setPicked([]);
              setChecked(false);
              check.reset();
            }}
          >
            {c("practice.again")}
          </button>
        </>
      )}
      <Saved saved={check.saved} failed={check.failed} />
    </fieldset>
  );
}

/**
 * An order game: the child taps the steps from first to last, then checks. `items` are in the right
 * order; they are shown mixed the way the author's site mixes them (`shown`, or her first
 * buildings' stride). The score is how many steps were in their place.
 */
export function OrderGame({ items, success, fail, topic, shown: mixed, ...props }: PracticeProps & { items: string[]; success: string; fail: string; topic: string; shown?: number[] }) {
  const { c } = useBuilding().kit;
  const cheer = usePlayFx();
  const check = useSaveCheck(props);
  const n = items.length;
  const shown = useRef(mixed ?? items.map((_, i) => (i * 2 + 1) % n)).current;
  const [picked, setPicked] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);
  const inPlace = picked.filter((idx, pos) => idx === pos).length;
  const isRight = checked && inPlace === n;
  return (
    <div className="b5-sheet">
      <p className="sub">{c("practice.orderIntro")}</p>
      <div className="b5-timeline b5-order">
        {shown.map((idx) => {
          const pos = picked.indexOf(idx);
          return (
            <button key={idx} type="button" className={`b5-tl-item ${pos !== -1 ? "picked" : ""}`} disabled={checked || pos !== -1} onClick={() => setPicked((old) => [...old, idx])}>
              {pos !== -1 && <span className="b5-tl-badge">{pos + 1}</span>}
              {items[idx]}
            </button>
          );
        })}
      </div>
      {picked.length === n && !checked && (
        <button
          type="button"
          className="btn primary"
          onClick={(e) => {
            const right = inPlace === n;
            if (right) cheer.right(e.currentTarget);
            else cheer.wrong();
            check.save(inPlace, n, { [topic]: { ok: right ? 1 : 0, bad: right ? 0 : 1 } });
            setChecked(true);
          }}
        >
          {c("practice.check")}
        </button>
      )}
      {checked && (
        <>
          {isRight ? (
            <Note title={c("practice.orderRight")}>{success}</Note>
          ) : (
            <Note title={c("practice.orderWrong")} tone="warning">
              {fail}
            </Note>
          )}
          <button
            type="button"
            className="btn"
            onClick={() => {
              setPicked([]);
              setChecked(false);
              check.reset();
            }}
          >
            {c("practice.again")}
          </button>
        </>
      )}
      {picked.length > 0 && picked.length < n && (
        <p className="sub">
          {c("practice.orderProgress", { n: picked.length, total: n })}{" "}
          <button type="button" className="btn small" onClick={() => setPicked([])}>
            {c("practice.restart")}
          </button>
        </p>
      )}
      <Saved saved={check.saved} failed={check.failed} />
    </div>
  );
}
