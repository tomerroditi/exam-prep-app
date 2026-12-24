import { useRef, useState } from "react";
import type { TopicTally } from "../../../data/types";
import { Html } from "../../../components/ui";
import { useKit } from "../context";
import { QuestionCard } from "../QuestionCard";
import type { ActivityProps } from "../types";
import { record } from "../util";
import type { ArcadeConfig } from "./types";

const COLORS: [string, string][] = [
  ["#8b5cf6", "#6d28d9"],
  ["#10b981", "#047857"],
  ["#ef4444", "#b91c1c"],
];
/** Hits to beat the monster, and the questions drawn for the fight. */
const HP = 8;
const DRAW = 14;
const HEARTS = 3;

function MonsterSvg({ c, d, mood }: { c: string; d: string; mood: string }) {
  return (
    <svg viewBox="0 0 200 170" className={`mon ${mood}`} aria-hidden="true">
      <path d="M52 48 L36 8 L76 34Z M148 48 L164 8 L124 34Z" fill={d} />
      <path d="M100 26c48 0 76 34 76 78 0 22-4 42-10 56l-18-14-16 16-16-16-16 16-16-16-16 16-16-16-18 14c-6-14-10-34-10-56 0-44 28-78 76-78Z" fill={c} />
      <circle cx="72" cy="80" r="21" fill="#fff" />
      <circle cx="128" cy="80" r="21" fill="#fff" />
      <circle cx="76" cy="84" r="9" fill="#1d1d2b" />
      <circle cx="124" cy="84" r="9" fill="#1d1d2b" />
      <path d="M66 116q34 26 68 0q-6 30-34 30t-34-30Z" fill="#1d1d2b" />
      <path d="M78 122l7 10 7-7Z M108 125l7 7 7-10Z" fill="#fff" />
    </svg>
  );
}

/** The monster talks with mistakes; each right correction is a hit. Eight hits win, three wrong answers lose. */
export default function Monster({ config, level, onFinish, onHelp }: ActivityProps & { config: ArcadeConfig }) {
  const { c } = useKit();
  const [list] = useState(() => config.fix(level, DRAW));
  const [i, setI] = useState(0);
  const [hp, setHp] = useState(HP);
  const [hearts, setHearts] = useState(HEARTS);
  const [mood, setMood] = useState("");
  const tally = useRef<Record<string, TopicTally>>({});
  // The auto-advance timer outlives a render: it reads the fight from here, not from state.
  const fight = useRef({ hp: HP, hearts: HEARTS, good: 0, i: 0 });
  const name = config.monsters[level];
  const [col, dark] = COLORS[level];
  const q = list[i];

  const next = () => {
    const f = fight.current;
    if (f.hp <= 0 || f.hearts <= 0 || f.i + 1 >= list.length) {
      const win = f.hp <= 0;
      onFinish({
        correct: f.good,
        total: win ? f.i + 1 : HP,
        topics: tally.current,
        extra: <Html className={`tip ${win ? "green" : "pink"}`} html={c(win ? "arcade.monster.win" : "arcade.monster.lose", { name })} />,
      });
      return;
    }
    f.i += 1;
    setI(f.i);
    setMood("");
  };

  return (
    <>
      <div className="card arenaM">
        <div className="row">
          <b>{name}</b>
          <span aria-label={c("arcade.monster.hearts")}>{"❤️".repeat(Math.max(0, hearts)) + "🤍".repeat(HEARTS - Math.max(0, hearts))}</span>
        </div>
        <div className="hpbar">
          <i style={{ inlineSize: `${(Math.max(0, hp) / HP) * 100}%` }} />
        </div>
        <div className="mwrap">
          <MonsterSvg key={`${i}-${mood}`} c={col} d={dark} mood={mood} />
          <Html className="bubble" html={q.say} />
        </div>
      </div>
      <div className="card">
        <div className="row">
          <span />
          <button type="button" className="btn help" onClick={() => onHelp(q.topic)}>
            {c("q.help")}
          </button>
        </div>
        <QuestionCard
          key={i}
          q={q}
          autoNext={1100}
          onHelp={() => onHelp(q.topic)}
          onAnswer={(ok) => {
            record(tally.current, q.topic, ok);
            const f = fight.current;
            if (ok) {
              f.hp -= 1;
              f.good += 1;
            } else f.hearts -= 1;
            setHp(f.hp);
            setHearts(f.hearts);
            setMood(ok ? "hit" : "laugh");
          }}
          nextLabel={c("arcade.monster.next")}
          onNext={next}
        />
      </div>
    </>
  );
}
