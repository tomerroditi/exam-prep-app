import { useRef, useState } from "react";
import type { TopicTally } from "../../../data/types";
import { Html, useDialogs } from "../../../components/ui";
import { useKit } from "../context";
import { QuestionCard } from "../QuestionCard";
import type { ActivityProps, Question } from "../types";
import { record, shuffle } from "../util";
import type { ArcadeConfig } from "./types";

const ROOM_BG = ["linear-gradient(#7a4a24,#a86d3a)", "linear-gradient(#134e5e,#2f8f83)", "linear-gradient(#3b2f63,#6b5aa8)"];
const ROOM_ICONS = [
  ["🧰", "🧭", "🦜", "🗺️"],
  ["🧪", "🔬", "🤖", "💡"],
  ["👑", "🕯️", "🛡️", "🐉"],
];
/** Right answers that open one object. */
const PER_OBJECT = 2;

/** An escape room: each of four objects opens after two right answers and shows one digit of the code; then the child types the code. */
export default function Escape({ config, level, onFinish, onHelp }: ActivityProps & { config: ArcadeConfig }) {
  const { c } = useKit();
  const dialogs = useDialogs();
  const [code] = useState(() => shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4));
  const banks = useRef<Question[][]>(config.locks.map((make) => make(level)));
  const [opened, setOpened] = useState([0, 0, 0, 0]);
  const [cur, setCur] = useState<number | null>(null);
  const [q, setQ] = useState<Question | null>(null);
  const [n, setN] = useState(0);
  const [typed, setTyped] = useState("");
  const score = useRef({ good: 0, asked: 0 });
  const tally = useRef<Record<string, TopicTally>>({});
  const all = opened.every((x) => x === PER_OBJECT);
  const name = c(`arcade.escape.rooms.${level}.n`);

  const draw = (k: number) => {
    if (!banks.current[k].length) banks.current[k] = config.locks[k](level);
    setCur(k);
    setQ(banks.current[k].pop()!);
    setN((x) => x + 1);
  };

  const press = (d: string) => {
    const t = d === "x" ? typed.slice(0, -1) : typed.length < 4 ? typed + d : typed;
    if (t.length < 4) return setTyped(t);
    if (t === code.join("")) {
      onFinish({ correct: score.current.good, total: score.current.asked, topics: tally.current, extra: <Html className="tip green" html={c("arcade.escape.win", { name })} /> });
      return;
    }
    setTyped("");
    dialogs.notify(c("arcade.escape.wrongCode"));
  };

  return (
    <>
      {dialogs.node}
      <div className="room" style={{ background: ROOM_BG[level] }}>
        <h3>{name}</h3>
        <p>{all ? c("arcade.escape.allDigits") : c(`arcade.escape.rooms.${level}.s`)}</p>
        <div className="objs">
          {ROOM_ICONS[level].map((icon, k) => (
            <button
              key={k}
              type="button"
              className={`obj ${opened[k] === PER_OBJECT ? "open" : ""} ${cur === k ? "cur" : ""}`}
              onClick={() => opened[k] < PER_OBJECT && draw(k)}
            >
              <small>{k + 1}</small>
              <span>{icon}</span>
              {c(`arcade.escape.rooms.${level}.o.${k}`)}
              <b>{opened[k] === PER_OBJECT ? code[k] : "🔒".repeat(PER_OBJECT - opened[k])}</b>
            </button>
          ))}
        </div>
        <div className="code" dir="ltr">
          {[0, 1, 2, 3].map((k) => (
            <i key={k}>{typed[k] ?? "_"}</i>
          ))}
        </div>
        {all && (
          <div className="pad" dir="ltr">
            {["1", "2", "3", "4", "5", "6", "7", "8", "9", "x"].map((d) => (
              <button key={d} type="button" aria-label={d === "x" ? c("arcade.escape.erase") : d} onClick={() => press(d)}>
                {d === "x" ? "⌫" : d}
              </button>
            ))}
          </div>
        )}
      </div>
      {!all && (
        <div className="card">
          {q && cur !== null ? (
            <>
              <div className="row">
                <span />
                <button type="button" className="btn help" onClick={() => onHelp(q.topic)}>
                  {c("q.help")}
                </button>
              </div>
              <QuestionCard
                key={n}
                q={q}
                onHelp={() => onHelp(q.topic)}
                onAnswer={(ok) => {
                  record(tally.current, q.topic, ok);
                  score.current.asked += 1;
                  if (ok) {
                    score.current.good += 1;
                    setOpened((o) => o.map((x, k) => (k === cur ? x + 1 : x)));
                  }
                }}
                nextLabel={c("arcade.escape.next")}
                onNext={() => {
                  if (opened[cur] < PER_OBJECT) draw(cur);
                  else {
                    setCur(null);
                    setQ(null);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }
                }}
              />
            </>
          ) : (
            <>
              <b>{c("arcade.escape.pick")}</b> <span className="sub">{c("arcade.escape.pickHint")}</span>
            </>
          )}
        </div>
      )}
    </>
  );
}
