import { CATS, categoryOf } from "../../content/connectives";
import { c } from "../../content/connectives/strings";

/** "Words to practise again": the connectives a round got wrong, each with its group. */
export function MissedWords({ words }: { words: string[] }) {
  const unique = [...new Set(words)];
  if (!unique.length) return null;
  return (
    <div style={{ textAlign: "start", marginBlockStart: 12 }}>
      <b>{c("finish.practiceMore")}</b>
      <div className="chips">
        {unique.map((word) => {
          const cat = CATS[categoryOf(word) ?? "add"];
          return (
            <span key={word} className="chip" style={{ ["--c" as string]: cat.hex }}>
              {word} – {cat.n}
            </span>
          );
        })}
      </div>
    </div>
  );
}
