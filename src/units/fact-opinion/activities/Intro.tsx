import { useState, type ReactNode } from "react";
import { Html } from "../../../components/ui";
import { c } from "../../../content/fact-opinion/strings";
import type { KitActivity } from "../../kit/types";

/** Before a task: how it is played and what to remember (the author's opening screen). The task starts on "go". */
export default function Intro({ act, onHelp, children }: { act: KitActivity; onHelp: (topic: string) => void; children: ReactNode }) {
  const [go, setGo] = useState(false);
  if (go) return <>{children}</>;
  return (
    <div className="card" style={{ textAlign: "center" }}>
      <div style={{ fontSize: 52 }} aria-hidden="true">
        {act.icon}
      </div>
      <h2>{c("intro.title")}</h2>
      <div style={{ margin: "4px 0 12px" }}>
        <Html as="p" html={c(`acts.${act.id}.how`)} />
      </div>
      <Html className="tip rt-rule" html={c("intro.rule", { rule: c(`acts.${act.id}.rule`) })} />
      <div className="row" style={{ justifyContent: "center" }}>
        <button type="button" className="btn primary big" style={{ inlineSize: "auto" }} onClick={() => setGo(true)}>
          {c("intro.go")}
        </button>
        <button type="button" className="btn help" onClick={() => onHelp(act.topic ?? "fo")}>
          {c("intro.reminder")}
        </button>
      </div>
    </div>
  );
}
