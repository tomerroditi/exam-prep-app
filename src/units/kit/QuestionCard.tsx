import { useState } from "react";
import { Html } from "../../components/ui";
import { usePlayFx } from "../../rewards/PlayFx";
import { useKit } from "./context";
import type { Question } from "./types";
import { pick } from "./util";

/** One multiple-choice question with its feedback. Shared by quiz rounds, bonus games and a unit's own games. */
export function QuestionCard({
  q,
  onAnswer,
  onNext,
  nextLabel,
  onHelp,
}: {
  q: Question;
  onAnswer: (ok: boolean) => void;
  onNext: () => void;
  nextLabel: string;
  onHelp: () => void;
}) {
  const { c, cList, helpHtml } = useKit();
  const cheer = usePlayFx();
  const [chosen, setChosen] = useState<string | null>(null);
  const [praise] = useState(() => pick(cList("q.praise")));
  const answered = chosen !== null;
  const ok = chosen === q.ans;

  return (
    <>
      <div style={{ fontWeight: 700, marginBlockStart: 6 }}>{q.head}</div>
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
            }}
          >
            {q.optLabel ? q.optLabel(o) : o}
          </button>
        ))}
      </div>
      {answered && (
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
