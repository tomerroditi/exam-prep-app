import { useState } from "react";
import { familyText, mineList, plainLetters, rootLabel, type Family } from "../../../content/roots";
import { c } from "../../../content/roots/strings";
import type { ActivityProps } from "../../kit/types";
import Steps, { type StepDone } from "./Steps";

/** One word in the cave: press the letters that were added until the root's letters are left. */
function Cave({ f, w, done }: { f: Family; w: string; done: StepDone }) {
  const letters = [...w];
  const [off, setOff] = useState<boolean[]>(() => letters.map(() => false));
  const [result, setResult] = useState<boolean | null>(null);
  const [warn, setWarn] = useState("");
  const left = letters.filter((_, k) => !off[k]).join("");
  const added = w.length - f.r.length;
  const check = (el: Element) => {
    if (left.length !== f.r.length) return setWarn(c("mine.exactly", { n: f.r.length, now: left.length }));
    const ok = plainLetters(left) === f.r;
    setResult(ok);
    done(ok, c("mine.after", { w, root: rootLabel(f.r), family: familyText(f) }), el);
  };
  return (
    <>
      <div style={{ fontWeight: 700, marginBlockEnd: 6 }}>{c(added === 1 ? "mine.promptOne" : "mine.promptMany", { n: c(`mine.count.${added}`) })}</div>
      <div className="rt-cave">
        <div className="rt-rocks">
          {letters.map((ch, k) => (
            <button
              key={k}
              type="button"
              className={`rt-rock${off[k] ? " off" : ""}${result !== null && !off[k] ? (result ? " gem" : " dust") : ""}`}
              disabled={result !== null}
              aria-pressed={off[k]}
              onClick={() => (setWarn(""), setOff((o) => o.map((v, i) => (i === k ? !v : v))))}
            >
              {ch}
            </button>
          ))}
        </div>
        <div className="rt-cart">🛒 {left.length === f.r.length ? rootLabel(plainLetters(left)) : c("mine.left", { n: left.length })}</div>
      </div>
      {result === null && (
        <button type="button" className="btn primary" onClick={(e) => check(e.currentTarget)}>
          {c("mine.check")}
        </button>
      )}
      {warn && <div className="feedback no">{warn}</div>}
    </>
  );
}

/** Root miners: eight words; take away the added letters and keep the root. */
export default function Mine({ level, onFinish, onHelp }: ActivityProps) {
  const [items] = useState(() => mineList(level));
  return <Steps items={items} topic="root" onFinish={onFinish} onHelp={onHelp} render={(x, done) => <Cave f={x.f} w={x.w} done={done} />} />;
}
