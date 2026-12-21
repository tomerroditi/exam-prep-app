import { useRef, useState } from "react";
import { Html } from "../../../components/ui";
import { doorsPrizes, doorsRound, mailRound, type PickStep } from "../../../content/homonyms";
import { c, cList } from "../../../content/homonyms/strings";
import type { TopicTally } from "../../../data/types";
import { usePlayFx } from "../../../rewards/PlayFx";
import type { ActivityProps } from "../../kit/types";
import { pick, record } from "../../kit/util";

/**
 * Two doors or two mailboxes, and one is right (the author's `pickGame`). Behind a right door waits a
 * treasure for the child's collection; a letter goes to the box with the right spelling.
 */
function PickRound({ steps, topic, prizes, onFinish, onHelp }: ActivityProps & { steps: PickStep[]; topic: string; prizes: string[] }) {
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
    // A right door opens on the next treasure; the mailboxes give none.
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
  /** An option's face; the right door the child opened shows its treasure. */
  const face = (n: number) => (ok && n === chosen && got.length > 0 ? step.opts[n].html.replace("🚪", got[got.length - 1]) : step.opts[n].html);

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
        <div className={`hm-picks ${step.cls}`}>
          {step.opts.map((o, n) => (
            <button
              key={`${i}-${n}`}
              type="button"
              className={`hm-pk${answered && o.ok ? " yes" : ""}${answered && n === chosen && !o.ok ? " nope" : ""}`}
              disabled={answered}
              onClick={(e) => choose(n, e.currentTarget)}
            >
              <Html as="span" className="hm-face" html={face(n)} />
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

/** Two doors: open the one with the right reading of the word in the sentence. */
export function Doors(props: ActivityProps) {
  const [round] = useState(() => ({ steps: doorsRound(props.level), prizes: doorsPrizes() }));
  return <PickRound steps={round.steps} prizes={round.prizes} topic="hg" {...props} />;
}

/** The mailboxes: send each letter to the box with the right spelling of its missing word. */
export function Mail(props: ActivityProps) {
  const [steps] = useState(() => mailRound(props.level));
  return <PickRound steps={steps} prizes={[]} topic="hp" {...props} />;
}
