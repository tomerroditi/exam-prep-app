import { useRef, useState } from "react";
import type { TopicTally } from "../../../data/types";
import { useKit } from "../context";
import { QuestionCard } from "../QuestionCard";
import type { ActivityProps } from "../types";
import { record, useTimers } from "../util";
import type { ArcadeConfig } from "./types";

const COLORS = ["#ff8fae", "#a78bfa", "#6cc4f0", "#7fd796", "#f2c94c", "#ffa66b", "#8fb8ea", "#f59ab8", "#6fd18a", "#c4b5fd"];

/** Spin the wheel: where it stops, plus the chips under it, make the question. */
export default function Wheel({ config, level, onFinish, onHelp }: ActivityProps & { config: ArcadeConfig }) {
  const { c } = useKit();
  const later = useTimers();
  // Labels first: a unit whose labels change by level picks them, then asks about the same ones.
  const [{ labels, plan }] = useState(() => {
    const labels = typeof config.wheelLabels === "function" ? config.wheelLabels(level) : config.wheelLabels;
    return { labels, plan: config.wheel(level) };
  });
  const seg = 360 / labels.length;
  const [i, setI] = useState(0);
  const [rot, setRot] = useState(0);
  const [phase, setPhase] = useState<"ready" | "spinning" | "asking">("ready");
  const [results, setResults] = useState<boolean[]>([]);
  const tally = useRef<Record<string, TopicTally>>({});
  const box = useRef<HTMLDivElement>(null);
  const spin = plan[i];

  const go = () => {
    setPhase("spinning");
    const want = 360 - (spin.g * seg + seg / 2);
    setRot((r) => r + 1440 + (((want - (r % 360)) + 360) % 360));
    later(() => setPhase("asking"), matchMedia("(prefers-reduced-motion:reduce)").matches ? 200 : 2300);
  };

  return (
    <>
      <div className="progress">
        {plan.map((_, k) => (
          <span key={k} className={k < results.length ? (results[k] ? "ok" : "bad") : ""} />
        ))}
      </div>
      <div className="card" style={{ textAlign: "center" }} ref={box}>
        <div className="wheelbox">
          <div className="pin" />
          <div
            className="wheel"
            aria-hidden="true"
            style={{ transform: `rotate(${rot}deg)`, background: `conic-gradient(${labels.map((_, k) => `${COLORS[k % COLORS.length]} ${k * seg}deg ${(k + 1) * seg}deg`).join(",")})` }}
          >
            {labels.map((p, k) => (
              <b key={k} style={{ transform: `rotate(${k * seg + seg / 2}deg)` }}>
                <span>{p}</span>
              </b>
            ))}
          </div>
          <button type="button" className="spin" disabled={phase !== "ready"} onClick={go}>
            {c("arcade.wheel.spin")}
          </button>
        </div>
        <div className="combo" aria-live="polite">
          {phase === "spinning" && <span className="sub">{c("arcade.wheel.spinning")}</span>}
          {phase === "asking" &&
            spin.chips.map(([w, col], k) => (
              <span key={k} className="chip on" style={{ ["--c" as string]: col }}>
                {w}
              </span>
            ))}
        </div>
      </div>
      {phase === "asking" && (
        <div className="card">
          <div className="row">
            <span />
            <button type="button" className="btn help" onClick={() => onHelp(spin.q.topic)}>
              {c("q.help")}
            </button>
          </div>
          <QuestionCard
            key={i}
            q={spin.q}
            onHelp={() => onHelp(spin.q.topic)}
            onAnswer={(ok) => {
              record(tally.current, spin.q.topic, ok);
              setResults((r) => [...r, ok]);
            }}
            nextLabel={c(i + 1 < plan.length ? "arcade.wheel.next" : "q.toSummary")}
            onNext={() => {
              if (i + 1 >= plan.length) {
                onFinish({ correct: [...results].filter(Boolean).length, total: plan.length, topics: tally.current });
                return;
              }
              setI(i + 1);
              setPhase("ready");
              box.current?.scrollIntoView({ behavior: "smooth", block: "center" });
            }}
          />
        </div>
      )}
    </>
  );
}
