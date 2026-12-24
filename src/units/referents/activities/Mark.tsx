import { useState } from "react";
import { Html } from "../../../components/ui";
import { MARK, cleanW } from "../../../content/referents";
import { c } from "../../../content/referents/strings";
import type { ActivityProps } from "../../kit/types";
import { shuffle } from "../../kit/util";
import { ROUND } from "../config";
import Steps, { type StepDone } from "./Steps";

function Sentence({ s, t, done }: { s: string; t: string; done: StepDone }) {
  const targets = t.split(",");
  const words = s.split(" ");
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [checked, setChecked] = useState(false);
  const [empty, setEmpty] = useState(false);
  const isRef = (k: number) => targets.includes(cleanW(words[k]));
  const toggle = (k: number) => {
    setEmpty(false);
    setSelected((old) => {
      const next = new Set(old);
      if (!next.delete(k)) next.add(k);
      return next;
    });
  };
  const check = (el: Element) => {
    if (!selected.size) return setEmpty(true);
    setChecked(true);
    done(
      words.every((_, k) => isRef(k) === selected.has(k)),
      c("mark.answer", { words: targets.join(", ") }),
      el,
    );
  };
  return (
    <div className="ref-mark">
      <div style={{ fontWeight: 700 }}>
        <Html as="span" html={c("mark.prompt")} /> {targets.length > 1 && <span className="sub">{c("mark.hint", { n: targets.length })}</span>}
      </div>
      <div className="sentence">
        {words.map((w, k) => {
          const state = !checked ? (selected.has(k) ? "sel" : "") : selected.has(k) ? (isRef(k) ? "right" : "wrong") : isRef(k) ? "miss" : "";
          return (
            <span key={k}>
              <button type="button" className={`tok ${state}`} aria-pressed={selected.has(k)} disabled={checked} onClick={() => toggle(k)}>
                {w}
              </button>{" "}
            </span>
          );
        })}
      </div>
      {!checked && (
        <button type="button" className="btn primary" onClick={(e) => check(e.currentTarget)}>
          {c("mark.check")}
        </button>
      )}
      {empty && <div className="feedback no">{c("mark.empty")}</div>}
    </div>
  );
}

/** Press every referent in a sentence, then check. A sentence is right only when exactly its referents are marked. */
export default function Mark(props: ActivityProps) {
  const [items] = useState(() => shuffle(MARK[props.level]).slice(0, ROUND));
  return <Steps items={items} topic="find" render={([s, t], done) => <Sentence s={s} t={t} done={done} />} {...props} />;
}
