import { useState } from "react";
import { Html } from "../../components/ui";
import { usePlayFx } from "../../rewards/PlayFx";
import { useKit } from "./context";
import type { Question } from "./types";
import { pick, useTimers } from "./util";

/** One multiple-choice question with its feedback. Shared by quiz rounds, bonus games and a unit's own games. */
export function QuestionCard({
  q,
  onAnswer,
  onNext,
  nextLabel,
  onHelp,
  autoNext,
}: {
  q: Question;
  onAnswer: (ok: boolean) => void;
  onNext: () => void;
  nextLabel: string;
  onHelp: () => void;
  /** After a right answer, move on by itself after this many ms (the author's fast games). */
  autoNext?: number;
}) {
  const { c, cList, helpHtml } = useKit();
  const cheer = usePlayFx();
  const [chosen, setChosen] = useState<string | null>(null);
  const [praise] = useState(() => pick(cList("q.praise")));
  const later = useTimers();
  const answered = chosen !== null;
  const ok = chosen === q.ans;
  const auto = ok && autoNext !== undefined;

  return (
    <>
      {q.headHtml ? <Html className="q-head" html={q.head} /> : <div className="q-head">{q.head}</div>}
      {q.body}
      <div className={`opts ${q.optsClass ?? ""}`}>
        {q.opts.map((o) => (
          <button
            key={o}
            type="button"
            className={`opt ${answered && o === q.ans ? "right" : ""} ${answered && o === chosen && !ok ? "wrong" : ""}`}
            disabled={answered}
            onClick={(e) => {
              setChosen(o);
              if (o === q.ans) cheer.right(e.currentTarget);
              else cheer.wrong();
              onAnswer(o === q.ans);
              if (o === q.ans && autoNext !== undefined) later(onNext, autoNext);
            }}
          >
            {q.optLabel ? q.optLabel(o) : o}
          </button>
        ))}
      </div>
      {answered && !auto && (
        <div className={`feedback ${ok ? "ok" : "no"}`} aria-live="polite">
          <b>{ok ? praise : c("q.notQuite")}</b>
          <Html html={q.after} />
          <div className="row" style={{ marginBlockStart: 10 }}>
            {ok || !helpHtml ? (
              <span />
            ) : (
              <button type="button" className="btn help" onClick={onHelp}>
                {c("q.fullHelp")}
              </button>
            )}
            <button type="button" className="btn primary" onClick={onNext}>
              {nextLabel}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
