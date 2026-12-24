import { useRef, useState, type ReactNode } from "react";
import { Html } from "../../../components/ui";
import {
  GENDERS,
  NOUN_WORDS,
  PASSAGE_HINT,
  WS_CONCRETE,
  WS_CONCRETE_OPTIONS,
  WS_CONTEXT,
  WS_GENDER,
  WS_GENDER_OPTIONS,
  WS_PASSAGE,
  WS_PASSAGE_MIN,
  WS_PLURAL,
  YES_NO,
  samePlural,
  type Topic,
} from "../../../content/building5";
import { c } from "../../../content/building5/strings";
import type { TopicTally } from "../../../data/types";
import { usePlayFx } from "../../../rewards/PlayFx";
import type { ActivityProps } from "../../kit/types";
import { record } from "../../kit/util";
import { HintReveal, Note } from "../../kit/building/widgets";

// Floor 1's practice, as on the author's worksheet: the child answers every row, presses
// "check", sees what was right, then goes on to the summary, where the score is saved.
// Nothing the child types is saved: only how many rows were right.

type Tally = Record<string, TopicTally>;

function useCheck() {
  const cheer = usePlayFx();
  const tally = useRef<Tally>({});
  const [checked, setChecked] = useState(false);
  /** Tally every row, cheer once for the whole sheet. */
  const check = (el: Element, rows: { topic: Topic; ok: boolean }[]) => {
    for (const r of rows) record(tally.current, r.topic, r.ok);
    if (rows.every((r) => r.ok)) cheer.right(el);
    else cheer.wrong();
    setChecked(true);
  };
  return { checked, check, tally };
}

/** The score line after a check, and the way on to the summary. */
function Summary({
  n,
  total,
  onNext,
}: {
  n: number;
  total: number;
  onNext: () => void;
}) {
  return (
    <>
      {n === total ? (
        <Note title={c("check.allRight", { n, total })}>
          {c("check.allRightBody")}
        </Note>
      ) : (
        <Note title={c("check.someRight", { n, total })} tone="warning">
          {c("check.someRightBody")}
        </Note>
      )}
      <div className="footer">
        <button type="button" className="btn primary" onClick={onNext}>
          {c("check.toSummary")}
        </button>
      </div>
    </>
  );
}

/** One row of options: the child's choice, then right or wrong after the check. */
function Choice({
  label,
  options,
  value,
  correct,
  checked,
  onPick,
}: {
  label: ReactNode;
  options: string[];
  value: string | undefined;
  correct: string;
  checked: boolean;
  onPick: (v: string) => void;
}) {
  return (
    <fieldset className="b5-q">
      <legend>{label}</legend>
      <div className={`opts ${options.length === 3 ? "three" : ""}`}>
        {options.map((o) => (
          <button
            key={o}
            type="button"
            aria-pressed={value === o}
            disabled={checked}
            className={`opt ${value === o ? (checked ? (o === correct ? "right" : "wrong") : "picked") : checked && o === correct ? "right" : ""}`}
            onClick={() => onPick(o)}
          >
            {o}
          </button>
        ))}
      </div>
      {checked && (
        <p className="sub">
          {value === correct
            ? c("check.right")
            : c("check.answerIs", { a: correct })}
        </p>
      )}
    </fieldset>
  );
}

/** A sheet of rows that each take one choice: gender (1), concrete or abstract (3), noun in context (5). */
function ChoiceSheet({
  task,
  rows,
  options,
  topic,
  after,
  onFinish,
}: Pick<ActivityProps, "onFinish"> & {
  task: string;
  rows: { key: string; label: ReactNode; correct: string }[];
  options: string[];
  topic: Topic;
  after?: ReactNode;
}) {
  const { checked, check, tally } = useCheck();
  const [ans, setAns] = useState<Record<string, string>>({});
  const answered = rows.filter((r) => ans[r.key] !== undefined).length;
  const right = rows.filter((r) => ans[r.key] === r.correct).length;
  return (
    <div className="card b5-sheet">
      <Html html={c(task)} />
      {rows.map((r) => (
        <Choice
          key={r.key}
          label={r.label}
          options={options}
          value={ans[r.key]}
          correct={r.correct}
          checked={checked}
          onPick={(v) => setAns((old) => ({ ...old, [r.key]: v }))}
        />
      ))}
      {after}
      {!checked ? (
        <button
          type="button"
          className="btn primary"
          disabled={answered < rows.length}
          onClick={(e) =>
            check(
              e.currentTarget,
              rows.map((r) => ({ topic, ok: ans[r.key] === r.correct })),
            )
          }
        >
          {answered < rows.length
            ? c("check.left", { n: rows.length - answered })
            : c("check.check")}
        </button>
      ) : (
        <Summary
          n={right}
          total={rows.length}
          onNext={() =>
            onFinish({
              correct: right,
              total: rows.length,
              topics: tally.current,
            })
          }
        />
      )}
    </div>
  );
}

/** Worksheet 1: masculine noun, feminine noun, or not a noun. */
export function GenderSheet({ onFinish }: ActivityProps) {
  return (
    <ChoiceSheet
      task="ws.genderTask"
      topic="gender"
      options={WS_GENDER_OPTIONS}
      rows={WS_GENDER.map((r) => ({
        key: r.word,
        label: r.word,
        correct: r.correct,
      }))}
      onFinish={onFinish}
    />
  );
}

/** Worksheet 3: concrete or abstract. */
export function ConcreteSheet({ onFinish }: ActivityProps) {
  return (
    <ChoiceSheet
      task="ws.concreteTask"
      topic="concrete"
      options={WS_CONCRETE_OPTIONS}
      rows={WS_CONCRETE.map((r) => ({
        key: r.word,
        label: r.word,
        correct: r.correct,
      }))}
      onFinish={onFinish}
    />
  );
}

/** Worksheet 5: is the word a noun in this sentence? Then a sentence on how they decided, not saved. */
export function ContextSheet({ onFinish }: ActivityProps) {
  const [why, setWhy] = useState("");
  const after = (
    <div className="field">
      <label htmlFor="b5-why">{c("ws.explain")}</label>
      <textarea
        id="b5-why"
        className="text"
        dir="auto"
        value={why}
        onChange={(e) => setWhy(e.target.value)}
      />
      <p className="sub">{c("ws.explainHint")}</p>
    </div>
  );
  return (
    <ChoiceSheet
      task="ws.contextTask"
      topic="context"
      options={YES_NO}
      rows={WS_CONTEXT.map((r, i) => ({
        key: String(i),
        label: c("ws.contextRow", { sentence: r.sentence, marked: r.marked }),
        correct: r.correct,
      }))}
      after={after}
      onFinish={onFinish}
    />
  );
}

/** Worksheet 2: type the plural and choose the gender. The typed word is checked here and dropped. */
export function PluralSheet({ onFinish }: ActivityProps) {
  const { checked, check, tally } = useCheck();
  const [plurals, setPlurals] = useState<Record<string, string>>({});
  const [genders, setGenders] = useState<Record<string, string>>({});
  const filled = WS_PLURAL.filter(
    (r) => (plurals[r.word] ?? "").trim() && genders[r.word],
  ).length;
  const rowOk = (r: (typeof WS_PLURAL)[number]) =>
    samePlural(plurals[r.word] ?? "", r.plural) && genders[r.word] === r.gender;
  const right = WS_PLURAL.filter(rowOk).length;
  return (
    <div className="card b5-sheet">
      <Html html={c("ws.pluralTask")} />
      {WS_PLURAL.map((r) => (
        <fieldset key={r.word} className="b5-q">
          <legend>
            <b>{r.word}</b>
          </legend>
          <label className="field">
            {c("ws.pluralLabel")}
            <input
              className={`text ${checked ? (samePlural(plurals[r.word] ?? "", r.plural) ? "right" : "wrong") : ""}`}
              dir="auto"
              autoComplete="off"
              disabled={checked}
              value={plurals[r.word] ?? ""}
              onChange={(e) =>
                setPlurals((old) => ({ ...old, [r.word]: e.target.value }))
              }
            />
          </label>
          <Choice
            label={c("ws.genderLabel")}
            options={GENDERS}
            value={genders[r.word]}
            correct={r.gender}
            checked={checked}
            onPick={(v) => setGenders((old) => ({ ...old, [r.word]: v }))}
          />
          {checked && !rowOk(r) && (
            <p className="sub">
              {c("check.pluralAnswer", { plural: r.plural, gender: r.gender })}
            </p>
          )}
        </fieldset>
      ))}
      {!checked ? (
        <button
          type="button"
          className="btn primary"
          disabled={filled < WS_PLURAL.length}
          onClick={(e) =>
            check(
              e.currentTarget,
              WS_PLURAL.flatMap((r) => [
                {
                  topic: "plural" as const,
                  ok: samePlural(plurals[r.word] ?? "", r.plural),
                },
                { topic: "gender" as const, ok: genders[r.word] === r.gender },
              ]),
            )
          }
        >
          {filled < WS_PLURAL.length
            ? c("check.fillLeft", { n: WS_PLURAL.length - filled })
            : c("check.check")}
        </button>
      ) : (
        <Summary
          n={right}
          total={WS_PLURAL.length}
          onNext={() =>
            onFinish({
              correct: right,
              total: WS_PLURAL.length,
              topics: tally.current,
            })
          }
        />
      )}
    </div>
  );
}

/** Tap words, then check: right picks green, wrong picks red, missed nouns outlined. */
function WordPicker({
  words,
  picked,
  checked,
  onToggle,
}: {
  words: { t: string; noun: boolean }[];
  picked: Set<number>;
  checked: boolean;
  onToggle: (i: number) => void;
}) {
  return (
    <div className="b5-tap-row">
      <div className="b5-words">
        {words.map((w, i) => {
          const state = !checked
            ? picked.has(i)
              ? "sel"
              : ""
            : picked.has(i)
              ? w.noun
                ? "right"
                : "wrong"
              : w.noun
                ? "miss"
                : "";
          return (
            <button
              key={i}
              type="button"
              className={`tok ${state}`}
              aria-pressed={picked.has(i)}
              disabled={checked}
              onClick={() => onToggle(i)}
            >
              {w.t}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function usePicks() {
  const [picked, setPicked] = useState<Set<number>>(new Set());
  const toggle = (i: number) =>
    setPicked((old) => {
      const next = new Set(old);
      if (!next.delete(i)) next.add(i);
      return next;
    });
  return { picked, toggle };
}

/** Floor 1, step 2: tap only the nouns among 15 words. A word is right when it is picked exactly if it is a noun. */
export function TapNouns({ onFinish }: ActivityProps) {
  const { checked, check, tally } = useCheck();
  const { picked, toggle } = usePicks();
  const words = NOUN_WORDS.map((w) => ({ t: w.word, noun: w.noun }));
  const rows = words.map((w, i) => ({
    topic: "noun" as const,
    ok: w.noun === picked.has(i),
  }));
  const right = rows.filter((r) => r.ok).length;
  return (
    <div className="card b5-sheet">
      <p>{c("tap.intro")}</p>
      <WordPicker
        words={words}
        picked={picked}
        checked={checked}
        onToggle={toggle}
      />
      {!checked ? (
        <button
          type="button"
          className="btn primary"
          onClick={(e) => check(e.currentTarget, rows)}
        >
          {c("tap.check")}
        </button>
      ) : (
        <>
          <Note
            title={c("tap.result", { n: right, total: words.length })}
            tone={right === words.length ? "note" : "warning"}
          >
            {c(right === words.length ? "tap.perfect" : "tap.notYet")}
          </Note>
          <div className="footer">
            <button
              type="button"
              className="btn primary"
              onClick={() =>
                onFinish({
                  correct: right,
                  total: words.length,
                  topics: tally.current,
                })
              }
            >
              {c("check.toSummary")}
            </button>
          </div>
        </>
      )}
    </div>
  );
}

/**
 * Worksheet 4: mark the nouns in a passage, at least 12. The author's sheet counts right and
 * wrong picks; the saved score counts every word, a noun picked or a non-noun left alone.
 */
export function PassageNouns({ onFinish }: ActivityProps) {
  const { checked, check, tally } = useCheck();
  const { picked, toggle } = usePicks();
  const rows = WS_PASSAGE.map((w, i) => ({
    topic: "noun" as const,
    ok: w.noun === picked.has(i),
  }));
  const good = WS_PASSAGE.filter((w, i) => picked.has(i) && w.noun).length;
  const bad = WS_PASSAGE.filter((w, i) => picked.has(i) && !w.noun).length;
  return (
    <div className="card b5-sheet">
      <Html html={c("ws.passageTask")} />
      <p>{c("ws.passageMark")}</p>
      <WordPicker
        words={WS_PASSAGE}
        picked={picked}
        checked={checked}
        onToggle={toggle}
      />
      <HintReveal item={PASSAGE_HINT} />
      {!checked ? (
        <button
          type="button"
          className="btn primary"
          disabled={picked.size < WS_PASSAGE_MIN}
          onClick={(e) => check(e.currentTarget, rows)}
        >
          {picked.size < WS_PASSAGE_MIN
            ? c("check.markLeft", { min: WS_PASSAGE_MIN, n: picked.size })
            : c("check.check")}
        </button>
      ) : (
        <>
          {bad === 0 && good >= WS_PASSAGE_MIN ? (
            <Note title={c("ws.passageGood", { n: good })}>
              {c("ws.passageGoodBody")}
            </Note>
          ) : (
            <Note title={c("ws.passageMixed", { n: good, bad })} tone="warning">
              {c("ws.passageMixedBody")}
            </Note>
          )}
          <div className="footer">
            <button
              type="button"
              className="btn primary"
              onClick={() =>
                onFinish({
                  correct: rows.filter((r) => r.ok).length,
                  total: rows.length,
                  topics: tally.current,
                })
              }
            >
              {c("check.toSummary")}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
