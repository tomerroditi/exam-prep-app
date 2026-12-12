import { useRef, useState } from "react";
import { SORT, SORT_WHY, type Topic } from "../../../content/nouns";
import { c, cList } from "../../../content/nouns/strings";
import { Html } from "../../../components/ui";
import { usePlayFx } from "../../../rewards/PlayFx";
import type { ActivityProps } from "../types";
import { pick, record, shuffle, useTimers, type Tally } from "../util";

export default function Sort({ level, onFinish, onHelp }: ActivityProps) {
  const data = SORT[level];
  const topic: Topic = level === 2 ? "kind" : "noun";
  const [items] = useState(() => shuffle(data.w).slice(0, 12));
  const [i, setI] = useState(0);
  const [results, setResults] = useState<boolean[]>([]);
  const [message, setMessage] = useState<{ ok: boolean; html: string } | null>(null);
  const [flash, setFlash] = useState<number | null>(null);
  const locked = useRef(false);
  const tally = useRef<Tally>({});
  const after = useTimers();
  const cheer = usePlayFx();
  const placed = (k: number) => items.slice(0, results.length).filter(([, basket]) => basket === k);

  function choose(k: number, el: Element) {
    if (locked.current || i >= items.length) return;
    locked.current = true;
    const [w, basket] = items[i];
    const ok = k === basket;
    if (ok) cheer.right(el);
    else cheer.wrong();
    const next = [...results, ok];
    record(tally.current, topic, ok);
    setResults(next);
    setFlash(basket);
    after(() => setFlash(null), 250);
    setMessage(
      ok
        ? { ok, html: `<b class="ok">${pick(cList("sort.praise"))}</b>` }
        : { ok, html: c("sort.wrong", { w, basket: data.b[basket][0], why: SORT_WHY[level][basket].replace("___", w) }) },
    );
    after(
      () => {
        locked.current = false;
        setMessage(null);
        if (i + 1 < items.length) return setI(i + 1);
        const wrongs = items.filter((_, idx) => !next[idx]);
        onFinish({
          correct: next.filter(Boolean).length,
          total: items.length,
          topics: tally.current,
          extra: wrongs.length ? (
            <Html className="tip pink end-text" html={c("sort.review", { list: wrongs.map(([word, b]) => `"${word}" ← ${data.b[b][0]}`).join(" · ") })} />
          ) : undefined,
        });
      },
      ok ? 700 : 2400,
    );
  }

  return (
    <>
      <div className="progress">
        {items.map((_, k) => (
          <span key={k} className={k < results.length ? (results[k] ? "ok" : "bad") : ""} />
        ))}
      </div>
      <div className="card">
        <div className="row">
          <b>{c("sort.prompt")}</b>
          <button type="button" className="btn help" onClick={() => onHelp(topic)}>
            {c("q.help")}
          </button>
        </div>
        <div key={i} className={`sortcard ${message && !message.ok ? "shake" : ""}`}>
          {items[i][0]}
        </div>
        <div style={{ minBlockSize: 48, textAlign: "center" }} aria-live="polite">
          {message && <Html as="span" html={message.html} />}
        </div>
        <div className="baskets" style={{ ["--n" as string]: data.b.length }}>
          {data.b.map(([name, emoji, bg, color], k) => (
            <button key={k} type="button" className={`basket ${flash === k ? "yes" : ""}`} style={{ ["--bg" as string]: bg, ["--c" as string]: color }} onClick={(e) => choose(k, e.currentTarget)}>
              <span className="e">{emoji}</span>
              {name}
              <div className="in">
                {placed(k).map(([w]) => (
                  <span key={w}>{w}</span>
                ))}
              </div>
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
