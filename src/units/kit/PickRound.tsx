import { useRef, useState } from "react";
import { Html } from "../../components/ui";
import type { TopicTally } from "../../data/types";
import { usePlayFx } from "../../rewards/PlayFx";
import { useKit } from "./context";
import type { ActivityProps } from "./types";
import { pick, record } from "./util";

/** One step of a two-choice game: the prompt (HTML), the choices, and the explanation (HTML). */
export interface PickStep {
  /** The look of the choices: `doors`, `boxes`, `trains`. */
  cls: string;
  top: string;
  /** A choice's face has a `<span class="pz">` that a prize replaces when it is the right one. */
  opts: { ok: boolean; html: string }[];
  after: string;
}

/**
 * Two choices, and one is right (the author's `pickGame`): her doors, mailboxes and trains. A right
 * choice can win a prize for the round's collection (`prizes`, in order). Strings: `picks.*`.
 */
export default function PickRound({ steps, topic, prizes, onFinish, onHelp }: ActivityProps & { steps: PickStep[]; topic: string; prizes: string[] }) {
  const { c, cList } = useKit();
  const cheer = usePlayFx();
  const [i, setI] = useState(0);
  const [results, setResults] = useState<boolean[]>([]);
  const [chosen, setChosen] = useState<number | null>(null);
  const [got, setGot] = useState<string[]>([]);
  const [praise, setPraise] = useState("");
  const tally = useRef<Record<string, TopicTally>>({});
  const step = steps[i];
  const answered = chosen !== null;
  const ok = answered && step.opts[chosen].ok;

  const choose = (n: number, el: Element) => {
    if (answered) return;
    const right = step.opts[n].ok;
    if (right) cheer.right(el);
    else cheer.wrong();
    record(tally.current, topic, right);
    setChosen(n);
    setResults((r) => [...r, right]);
    setPraise(pick(cList("picks.praise")));
    // A right choice wins the next prize, while there are any.
    if (right && prizes.length > got.length) setGot((g) => [...g, prizes[g.length]]);
  };
  const next = () => {
    if (i + 1 < steps.length) {
      setI(i + 1);
      setChosen(null);
      return;
    }
    const correct = results.filter(Boolean).length;
    onFinish({
      correct,
      total: steps.length,
      topics: tally.current,
      extra: got.length > 0 ? <Html className="tip green rt-review" html={c("picks.collection", { prizes: got.join(" ") })} /> : undefined,
    });
  };
  /** A choice's face; the right one the child picked shows its prize. */
  const face = (n: number) => (ok && n === chosen && got.length > 0 ? step.opts[n].html.replace(/<span class="pz">.*?<\/span>/, `<span class="pz">${got[got.length - 1]}</span>`) : step.opts[n].html);

  return (
    <>
      <div className="progress">
        {steps.map((_, k) => (
          <span key={k} className={k < results.length ? (results[k] ? "ok" : "bad") : k === i ? "cur" : ""} />
        ))}
      </div>
      <div className="card">
        <div className="row">
          <div className="sub">{c("picks.counter", { i: i + 1, n: steps.length })}</div>
          <button type="button" className="btn help" onClick={() => onHelp(topic)}>
            {c("q.help")}
          </button>
        </div>
        <Html key={`top${i}`} html={step.top} />
        <div className={`pk-row ${step.cls}`}>
          {step.opts.map((o, n) => (
            <button
              key={`${i}-${n}`}
              type="button"
              className={`pk${answered && o.ok ? " yes" : ""}${answered && n === chosen && !o.ok ? " nope" : ""}`}
              disabled={answered}
              onClick={(e) => choose(n, e.currentTarget)}
            >
              <Html as="span" className="pk-face" html={face(n)} />
            </button>
          ))}
        </div>
        <div aria-live="polite">
          {answered && (
            <div className={`feedback ${ok ? "ok" : "no"}`}>
              <b>{ok ? praise : c("picks.notQuite")}</b>
              <Html html={step.after} />
              <div className="row" style={{ marginBlockStart: 8 }}>
                <span />
                <button type="button" className="btn primary" onClick={next}>
                  {c(i + 1 < steps.length ? "picks.next" : "picks.toSummary")}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

