import { useState } from "react";
import { possessives, sameTwoWords, type Possessive } from "../../../content/referents";
import { c } from "../../../content/referents/strings";
import type { ActivityProps } from "../../kit/types";
import { ROUND } from "../config";
import Steps, { type StepDone } from "./Steps";

function Word({ p, done }: { p: Possessive; done: StepDone }) {
  const [value, setValue] = useState("");
  const [checked, setChecked] = useState(false);
  const [empty, setEmpty] = useState(false);
  // What the child types is checked here and never saved.
  const check = (el: Element) => {
    if (!value.trim()) return setEmpty(true);
    setChecked(true);
    done(sameTwoWords(value, p.full), `${p.w} = <span class="hl">${p.full}</span>`, el);
  };
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!checked) check(e.currentTarget);
      }}
    >
      <div style={{ fontWeight: 700 }}>{c("split.prompt")}</div>
      <div className="tip" style={{ margin: "8px 0", fontSize: 15 }}>
        {c("split.example")}
      </div>
      <div className="bigword">{p.w}</div>
      <input className="ref-input" type="text" dir="rtl" value={value} autoComplete="off" aria-label={c("split.label", { w: p.w })} placeholder={c("split.placeholder")} disabled={checked} onChange={(e) => (setEmpty(false), setValue(e.target.value))} />
      {!checked && (
        <div style={{ marginBlockStart: 12 }}>
          <button type="submit" className="btn primary">
            {c("split.check")}
          </button>
        </div>
      )}
      {empty && <div className="feedback no">{c("split.empty")}</div>}
    </form>
  );
}

/** Write a word with a possessive ending in two words: דגלו = הדגל שלו. */
export default function Split(props: ActivityProps) {
  const [items] = useState(() => possessives(props.level, ROUND));
  return <Steps items={items} topic="own" render={(p, done) => <Word p={p} done={done} />} {...props} />;
}
