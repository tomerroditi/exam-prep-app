import { useRef, useState } from "react";
import { Html } from "../../../components/ui";
import { BRICK, familyLabel, towerList, type TowerWord } from "../../../content/roots";
import { c, cList } from "../../../content/roots/strings";
import type { TopicTally } from "../../../data/types";
import { usePlayFx } from "../../../rewards/PlayFx";
import type { ActivityProps } from "../../kit/types";
import { pick, record, useTimers } from "../../kit/util";

/** Words per tower: the second tower starts from the ground. */
const PER_TOWER = 6;

/** The family tower: a word comes; into the tower if it is of the family, away if not. A mistake shakes the tower and takes a brick off. */
export default function Tower({ level, onFinish }: ActivityProps) {
  const cheer = usePlayFx();
  const later = useTimers();
  const [list] = useState(() => towerList(level));
  const [i, setI] = useState(0);
  const [bricks, setBricks] = useState<string[]>([]);
  const [results, setResults] = useState<boolean[]>([]);
  const [move, setMove] = useState<"drop" | "shake" | "">("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const wrong = useRef<TowerWord[]>([]);
  const tally = useRef<Record<string, TopicTally>>({});
  const x = list[i];
  const answered = results.length > i;

  const answer = (y: 0 | 1, el: Element) => {
    if (answered) return;
    const ok = y === x.y;
    record(tally.current, "fam", ok);
    const next = [...results, ok];
    setResults(next);
    if (ok) {
      cheer.right(el);
      if (x.y) setBricks((b) => [...b, x.w]);
      setMsg({ ok, text: pick(cList("q.praise")) });
    } else {
      cheer.wrong();
      wrong.current.push(x);
      setBricks((b) => b.slice(0, -1));
      setMsg({ ok, text: c(x.y ? "tower.wasIn" : "tower.wasOut", { w: x.w, family: familyLabel(x.f) }) });
    }
    setMove("");
    later(() => setMove(ok ? "drop" : "shake"), 20);
    later(() => {
      if (i + 1 === list.length) {
        const good = next.filter(Boolean).length;
        const extra = wrong.current.length ? (
          <Html className="tip pink rt-review" html={c("tower.review", { list: wrong.current.map((w) => c(w.y ? "tower.reviewIn" : "tower.reviewOut", { w: w.w, family: familyLabel(w.f) })).join(" · ") })} />
        ) : (
          <Html className="tip green rt-review" html={c("tower.stable")} />
        );
        return onFinish({ correct: good, total: list.length, topics: tally.current, extra });
      }
      if (i + 1 === PER_TOWER) setBricks([]);
      setMsg(null);
      setMove("");
      setI(i + 1);
    }, ok ? 750 : 2600);
  };

  return (
    <>
      <div className="progress">
        {list.map((_, k) => (
          <span key={k} className={k < results.length ? (results[k] ? "ok" : "bad") : k === i ? "cur" : ""} />
        ))}
      </div>
      <div className="rt-site" aria-hidden="true">
        <div className="rt-crane">🏗️</div>
        <div className={`rt-stack ${move}`}>
          {bricks
            .map((b, k) => (
              <div key={k} className="rt-brick" style={{ ["--b" as string]: BRICK[k % BRICK.length] }}>
                {b}
              </div>
            ))
            .reverse()}
        </div>
        <div className="rt-ground" />
      </div>
      <div className="card" style={{ textAlign: "center" }}>
        <Html html={c("tower.which", { n: i < PER_TOWER ? 1 : 2, family: familyLabel(x.f) })} />
        <div className="bigword">{x.w}</div>
        <div className="opts">
          {([1, 0] as const).map((y) => (
            <button key={y} type="button" className={`opt${answered && y === x.y ? " right" : ""}${answered && y !== x.y && !results[i] ? " wrong" : ""}`} disabled={answered} onClick={(e) => answer(y, e.currentTarget)}>
              {c(y ? "tower.in" : "tower.out")}
            </button>
          ))}
        </div>
        <div aria-live="polite" style={{ minBlockSize: 52, marginBlockStart: 8 }}>
          {msg && (msg.ok ? <b style={{ color: "#15803d" }}>{msg.text}</b> : <Html html={msg.text} />)}
        </div>
      </div>
    </>
  );
}
