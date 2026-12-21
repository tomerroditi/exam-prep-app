import { useState } from "react";
import { Html } from "../../../components/ui";
import { BANK, ansOf, refIdx, strip, whyOf, type BankItem } from "../../../content/referents";
import { c } from "../../../content/referents/strings";
import type { ActivityProps } from "../../kit/types";
import { shuffle } from "../../kit/util";
import { ROUND } from "../config";
import Steps, { type StepDone } from "./Steps";

function Pair({ x, done }: { x: BankItem; done: StepDone }) {
  const [pressed, setPressed] = useState<number | null>(null);
  const ref = refIdx(x);
  const press = (k: number, el: Element) => {
    setPressed(k);
    done(ref.includes(k), whyOf(x), el);
  };
  const answered = pressed !== null;
  return (
    <>
      <Html className="prompt" html={c("who.prompt", { w: ansOf(x) })} />
      <div className="sentence">
        {x[0].split(" ").map((w, k) => (
          <span key={k}>
            <button type="button" className={`tok ${answered && ref.includes(k) ? "right" : ""} ${pressed === k && !ref.includes(k) ? "wrong" : ""}`} disabled={answered} onClick={(e) => press(k, e.currentTarget)}>
              {w}
            </button>{" "}
          </span>
        ))}
        {x[1].split(" ").map((w, k) => (
          <span key={`b${k}`}>
            {w.includes("{") ? (
              <span className="hl">{strip(w)}</span>
            ) : (
              <button type="button" className={`tok ${pressed === -1 - k ? "wrong" : ""}`} disabled={answered} onClick={(e) => press(-1 - k, e.currentTarget)}>
                {w}
              </button>
            )}{" "}
          </span>
        ))}
      </div>
    </>
  );
}

/** "Who is it?": a referent is marked in the second sentence; press the word it means. */
export default function Who(props: ActivityProps) {
  const [items] = useState(() => shuffle(BANK[props.level]).slice(0, ROUND));
  return <Steps items={items} topic="ref" render={(x, done) => <Pair x={x} done={done} />} {...props} />;
}
