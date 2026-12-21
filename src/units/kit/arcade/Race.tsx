import { useEffect, useRef, useState } from "react";
import type { TopicTally } from "../../../data/types";
import { Html } from "../../../components/ui";
import { useKit } from "../context";
import { QuestionCard } from "../QuestionCard";
import type { ActivityProps } from "../types";
import { record } from "../util";
import type { ArcadeConfig } from "./types";

const GOAL = 10;
const DRAW = 14;
/** Seconds the alien needs per step, by level: it moves a quarter step every `sec * 250` ms. */
const SECONDS = [13, 11, 9];

/** A race against an alien: each right answer moves the child's ship; the alien moves on its own while a question is open. */
export default function Race({ config, level, onFinish, onHelp }: ActivityProps & { config: ArcadeConfig }) {
  const { c } = useKit();
  const [list] = useState(() => config.race(level, DRAW));
  const [started, setStarted] = useState(false);
  const [i, setI] = useState(0);
  const [me, setMe] = useState(0);
  const [rival, setRival] = useState(0);
  const tally = useRef<Record<string, TopicTally>>({});
  const run = useRef({ me: 0, good: 0, i: 0, rival: 0, paused: true, over: false });

  useEffect(() => {
    if (!started) return;
    const id = window.setInterval(() => {
      const r = run.current;
      // The clock stops while the child reads an explanation.
      if (r.paused || r.over || document.querySelector(".modal") || r.rival >= GOAL) return;
      r.rival += 0.25;
      setRival(r.rival);
    }, SECONDS[level] * 250);
    return () => clearInterval(id);
  }, [started, level]);

  const end = () => {
    const r = run.current;
    if (r.over) return;
    r.over = true;
    const win = r.me >= GOAL && r.rival < GOAL;
    onFinish({ correct: r.good, total: r.i, topics: tally.current, extra: <Html className={`tip ${win ? "green" : "blue"}`} html={c(win ? "arcade.race.win" : "arcade.race.lose")} /> });
  };
  const next = () => {
    const r = run.current;
    if (r.me >= GOAL || r.i >= list.length) return end();
    r.paused = false;
    setI(r.i);
  };
  const pos = (v: number) => ({ insetInlineStart: `calc((100% - 74px) * ${Math.min(1, v / GOAL)})` });

  return (
    <>
      <div className="space" aria-hidden="true">
        <div className="lane">
          <span className="ship me" style={pos(me)}>
            🚀
          </span>
          <i>🏁</i>
        </div>
        <div className="lane">
          <span className="ship" style={pos(rival)}>
            🛸
          </span>
          <i>🏁</i>
        </div>
      </div>
      <div className="card">
        {!started ? (
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 44 }}>🚀</div>
            <h2>{c("arcade.race.title")}</h2>
            <p style={{ margin: "4px 0 12px" }}>{c("arcade.race.intro")}</p>
            <button
              type="button"
              className="btn primary big"
              style={{ inlineSize: "auto" }}
              onClick={() => {
                setStarted(true);
                next();
              }}
            >
              {c("arcade.race.go")}
            </button>
          </div>
        ) : (
          <>
            <div className="row">
              <span />
              <button type="button" className="btn help" onClick={() => onHelp(list[i].topic)}>
                {c("q.help")}
              </button>
            </div>
            <QuestionCard
              key={i}
              q={list[i]}
              autoNext={650}
              onHelp={() => onHelp(list[i].topic)}
              onAnswer={(ok) => {
                const r = run.current;
                record(tally.current, list[i].topic, ok);
                r.paused = true;
                r.i += 1;
                if (ok) {
                  r.me += 1;
                  r.good += 1;
                  setMe(r.me);
                }
              }}
              nextLabel={c("arcade.race.next")}
              onNext={next}
            />
          </>
        )}
      </div>
    </>
  );
}
