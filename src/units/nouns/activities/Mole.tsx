import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { MCFG, MOLE } from "../../../content/nouns";
import { c } from "../../../content/nouns/strings";
import { Html } from "../../../components/ui";
import { usePlayFx } from "../../../rewards/PlayFx";
import type { ActivityProps } from "../types";
import { pick, record, useTimers, type Tally } from "../util";
import { ArcadeReview, arcadeScore, buildSequence, type ArcadeItem } from "./arcade";

const HOLES = 9;

interface Rabbit {
  id: number;
  item: ArcadeItem;
  up: boolean;
  state: "idle" | "hit" | "bad";
}

export default function Mole({ level, onFinish, onHelp }: ActivityProps) {
  const { t } = useTranslation();
  const cfg = MCFG[level];
  const [seq] = useState(() => buildSequence(MOLE, level, cfg.n, 1));
  const totalNouns = seq.filter((s) => s.noun).length;
  const [started, setStarted] = useState(false);
  const [holes, setHoles] = useState<(Rabbit | null)[]>(() => Array(HOLES).fill(null));
  const game = useRef({ hits: 0, wrong: [] as ArcadeItem[], missed: [] as string[], shown: 0, live: 0, over: false, busy: new Set<number>(), done: new Set<number>(), nextId: 0 });
  const tally = useRef<Tally>({});
  const after = useTimers();
  const cheer = usePlayFx();
  const g = game.current;

  const patch = (hole: number, id: number, change: Partial<Rabbit> | null) =>
    setHoles((list) => list.map((r, i) => (i === hole && r?.id === id ? (change ? { ...r, ...change } : null) : r)));

  function end() {
    if (g.over) return;
    g.over = true;
    onFinish({
      correct: g.hits,
      total: totalNouns,
      score: arcadeScore(g.hits, totalNouns, g.wrong.length),
      topics: tally.current,
      extra: <ArcadeReview missed={g.missed} wrong={g.wrong} labels={{ missed: c("mole.missed"), wrong: c("mole.wrong"), perfect: c("mole.perfect") }} />,
    });
  }

  function goDown(hole: number, id: number, delay: number) {
    after(() => {
      patch(hole, id, { up: false });
      after(() => {
        patch(hole, id, null);
        g.busy.delete(hole);
        g.live--;
        if (g.shown >= seq.length && g.live === 0) after(end, 300);
      }, 200);
    }, delay);
  }

  function pop() {
    if (g.over) return;
    if (g.shown >= seq.length) {
      if (g.live === 0) after(end, 300);
      return;
    }
    const free = Array.from({ length: HOLES }, (_, i) => i).filter((i) => !g.busy.has(i));
    if (g.live >= cfg.max || !free.length) return after(pop, 200);
    const hole = pick(free);
    const item = seq[g.shown++];
    const id = g.nextId++;
    g.busy.add(hole);
    g.live++;
    setHoles((list) => list.map((r, i) => (i === hole ? { id, item, up: false, state: "idle" } : r)));
    // Two frames so the rabbit renders below ground before the rise transition starts.
    requestAnimationFrame(() => requestAnimationFrame(() => patch(hole, id, { up: true })));
    after(() => {
      if (g.done.has(id)) return;
      g.done.add(id);
      if (item.noun) {
        g.missed.push(item.w);
        record(tally.current, "noun", false);
      }
      goDown(hole, id, 0);
    }, cfg.stay * (0.85 + Math.random() * 0.3));
    after(pop, cfg.gap * (0.8 + Math.random() * 0.5));
  }

  function tap(hole: number, rabbit: Rabbit, el: Element) {
    if (g.done.has(rabbit.id) || g.over) return;
    g.done.add(rabbit.id);
    if (rabbit.item.noun) cheer.right(el);
    else cheer.wrong();
    if (rabbit.item.noun) g.hits++;
    else g.wrong.push(rabbit.item);
    record(tally.current, "noun", rabbit.item.noun);
    patch(hole, rabbit.id, { state: rabbit.item.noun ? "hit" : "bad" });
    goDown(hole, rabbit.id, rabbit.item.noun ? 250 : 500);
  }

  return (
    <>
      <div className="hud">
        <div>
          🥕 <span>{g.hits}</span>
          <small>{c("mole.hudHits")}</small>
        </div>
        <div>
          ❌ <span>{g.wrong.length}</span>
          <small>{c("mole.hudWrong")}</small>
        </div>
        <div>
          🐰 <span>{seq.length - g.shown + g.live}</span>
          <small>{c("mole.hudLeft")}</small>
        </div>
      </div>
      <div style={{ position: "relative" }}>
        <div className="holes">
          {holes.map((rabbit, hole) => (
            <div key={hole} className="hole">
              {rabbit && (
                <button type="button" key={rabbit.id} className={`mole ${rabbit.up ? "up" : ""} ${rabbit.state === "idle" ? "" : rabbit.state}`} onClick={(e) => tap(hole, rabbit, e.currentTarget)}>
                  <span className="ear l" />
                  <span className="ear r" />
                  <span className="sign">{rabbit.state === "hit" ? `🥕 ${rabbit.item.w}` : rabbit.item.w}</span>
                </button>
              )}
            </div>
          ))}
        </div>
        {!started && (
          <div className="overlay" style={{ borderRadius: 22 }}>
            <div className="card">
              <div style={{ fontSize: 48 }}>🐰🥕</div>
              <h2>{c("mole.title")}</h2>
              <Html as="p" html={c("mole.intro")} />
              <p className="sub" style={{ margin: "0 0 12px" }}>
                {c("mole.meta", { level: t(`levels.${level}`, { lng: "he" }), n: seq.length })}
              </p>
              <div className="row" style={{ justifyContent: "center" }}>
                <button
                  type="button"
                  className="btn primary big"
                  style={{ width: "auto" }}
                  onClick={() => {
                    setStarted(true);
                    pop();
                  }}
                >
                  {c("balloons.start")}
                </button>
                <button type="button" className="btn help" onClick={() => onHelp("noun")}>
                  {c("mole.reminder")}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
