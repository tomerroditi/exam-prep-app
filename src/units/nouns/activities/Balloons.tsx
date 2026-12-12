import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { BAL } from "../../../content/nouns";
import { c, cList } from "../../../content/nouns/strings";
import { Html } from "../../../components/ui";
import { usePlayFx } from "../../../rewards/PlayFx";
import type { ActivityProps } from "../types";
import { pick, record, useTimers, type Tally } from "../util";
import { ArcadeReview, arcadeScore, buildSequence, type ArcadeItem } from "./arcade";

const COLORS = ["#ff5c8a", "#7b61ff", "#ff9f1c", "#2ec4b6", "#3a86ff", "#e63946", "#8ac926", "#f15bb5"];
/** Per level: seconds to cross the sky, ms between balloons, balloon count. */
const CONFIG = [
  { duration: 9, gap: 1350, count: 18 },
  { duration: 7.6, gap: 1100, count: 22 },
  { duration: 6.4, gap: 920, count: 26 },
];

interface Balloon {
  id: number;
  item: ArcadeItem;
  left: number;
  duration: number;
  sway: boolean;
  color: string;
  state: "up" | "pop" | "no";
}
interface Effect {
  id: number;
  x: number;
  y: number;
  text: string;
  color: string;
}

export default function Balloons({ level, onFinish, onHelp }: ActivityProps) {
  const { t } = useTranslation();
  const cfg = CONFIG[level];
  const [seq] = useState(() => buildSequence(BAL, level, cfg.count, 2));
  const totalNouns = seq.filter((s) => s.noun).length;
  const [started, setStarted] = useState(false);
  const [balloons, setBalloons] = useState<Balloon[]>([]);
  const [effects, setEffects] = useState<Effect[]>([]);
  const [, rerender] = useState(0);
  const game = useRef({ hits: 0, wrong: [] as ArcadeItem[], missed: [] as string[], spawned: 0, live: 0, over: false, nextId: 0 });
  const tally = useRef<Tally>({});
  const arena = useRef<HTMLDivElement>(null);
  const after = useTimers();
  const cheer = usePlayFx();
  const g = game.current;

  function end() {
    if (g.over) return;
    g.over = true;
    onFinish({
      correct: g.hits,
      total: totalNouns,
      score: arcadeScore(g.hits, totalNouns, g.wrong.length),
      topics: tally.current,
      extra: <ArcadeReview missed={g.missed} wrong={g.wrong} labels={{ missed: c("balloons.missed"), wrong: c("balloons.wrong"), perfect: c("balloons.perfect") }} />,
    });
  }

  function spawn() {
    if (g.over) return;
    const item = seq[g.spawned++];
    g.live++;
    setBalloons((list) => [
      ...list,
      { id: g.nextId++, item, left: Math.random(), duration: cfg.duration * (0.9 + Math.random() * 0.2), sway: Math.random() < 0.5, color: pick(COLORS), state: "up" },
    ]);
    if (g.spawned < seq.length) after(spawn, cfg.gap * (0.8 + Math.random() * 0.4));
  }

  function tap(b: Balloon, el: HTMLElement) {
    if (b.state !== "up" || g.over) return;
    const r = el.getBoundingClientRect();
    const a = arena.current!.getBoundingClientRect();
    const fx: Effect = { id: g.nextId++, x: r.left - a.left + r.width / 2, y: r.top - a.top + r.height / 2, text: "", color: "" };
    if (b.item.noun) {
      g.hits++;
      fx.text = `+1 ${pick(["💥", "✨", "🎉"])}`;
      fx.color = "#15803d";
    } else {
      g.wrong.push(b.item);
      fx.text = c("balloons.notNoun");
      fx.color = "#b91c1c";
    }
    if (b.item.noun) cheer.right(el);
    else cheer.wrong();
    record(tally.current, "noun", b.item.noun);
    setBalloons((list) => list.map((x) => (x.id === b.id ? { ...x, state: b.item.noun ? "pop" : "no" } : x)));
    setEffects((list) => [...list, fx]);
    after(() => setEffects((list) => list.filter((x) => x.id !== fx.id)), 900);
  }

  function flownAway(b: Balloon) {
    if (b.item.noun && b.state === "up") {
      g.missed.push(b.item.w);
      record(tally.current, "noun", false);
    }
    g.live--;
    setBalloons((list) => list.filter((x) => x.id !== b.id));
    rerender((n) => n + 1);
    if (g.spawned >= seq.length && g.live === 0) after(end, 400);
  }

  return (
    <>
      <div className="hud">
        <div>
          🎯 <span>{g.hits}</span>
          <small>{c("balloons.hudHits")}</small>
        </div>
        <div>
          ❌ <span>{g.wrong.length}</span>
          <small>{c("balloons.hudWrong")}</small>
        </div>
        <div>
          🎈 <span>{seq.length - g.spawned + g.live}</span>
          <small>{c("balloons.hudLeft")}</small>
        </div>
      </div>
      <div className="arena" ref={arena}>
        <div className="cloud" style={{ width: 110, height: 34, top: 60, right: "8%" }} />
        <div className="cloud" style={{ width: 80, height: 26, top: 150, left: "10%" }} />
        <div className="cloud" style={{ width: 120, height: 36, top: 260, right: "40%", opacity: 0.6 }} />
        {balloons.map((b) => (
          <div
            key={b.id}
            className={`bw ${b.sway ? "sway" : ""}`}
            style={{ ["--d" as string]: `${b.duration}s`, left: `calc((100% - 100px) * ${b.left.toFixed(3)})` }}
            onAnimationEnd={(e) => e.target === e.currentTarget && flownAway(b)}
          >
            <button type="button" className={`bal ${b.item.w.length > 6 ? "long" : ""} ${b.state === "up" ? "" : b.state}`} style={{ ["--b" as string]: b.color }} onClick={(e) => tap(b, e.currentTarget)}>
              {b.item.w}
            </button>
          </div>
        ))}
        {effects.map((fx) => (
          <div key={fx.id} className="boom" style={{ left: fx.x - 60, top: fx.y - 20, width: 120, textAlign: "center", color: fx.color }}>
            {fx.text}
          </div>
        ))}
        {!started && (
          <div className="overlay">
            <div className="card">
              <div style={{ fontSize: 48 }}>🎈</div>
              <h2>{c("balloons.title")}</h2>
              <Html as="p" html={c("balloons.intro")} />
              <p className="sub" style={{ margin: "0 0 12px" }}>
                {c("balloons.meta", { level: t(`levels.${level}`, { lng: "he" }), speed: cList("balloons.speed")[level], n: seq.length })}
              </p>
              <div className="row" style={{ justifyContent: "center" }}>
                <button
                  type="button"
                  className="btn primary big"
                  style={{ width: "auto" }}
                  onClick={() => {
                    setStarted(true);
                    spawn();
                  }}
                >
                  {c("balloons.start")}
                </button>
                <button type="button" className="btn help" onClick={() => onHelp("noun")}>
                  {c("balloons.reminder")}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
