// Pieces shared by the two reflex games (balloons, rabbits): the word sequence and the end-of-game review.
import { WHY, type NonNounKind, type NounPool } from "../../../content/nouns";
import { Html, WordList } from "../../../components/ui";
import { shuffle } from "../util";

export interface ArcadeItem {
  w: string;
  noun: boolean;
  kind?: NonNounKind;
}

function unique<T>(list: T[], key: (x: T) => string, count: number): T[] {
  const seen = new Set<string>();
  const out: T[] = [];
  for (const x of shuffle(list)) {
    if (seen.has(key(x))) continue;
    seen.add(key(x));
    out.push(x);
    if (out.length === count) break;
  }
  return out;
}

/**
 * Half nouns, half non-nouns. Pools are cumulative across levels; the current level's pool is
 * repeated `weight` extra times so its words come up more often.
 */
export function buildSequence(pools: NounPool[], level: number, count: number, weight: number): ArcadeItem[] {
  const used = pools.slice(0, level + 1);
  if (level > 0) for (let k = 0; k < weight; k++) used.push(pools[level]);
  const half = Math.ceil(count / 2);
  return shuffle([
    ...unique(used.flatMap((p) => p.n), (w) => w, half).map((w) => ({ w, noun: true })),
    ...unique(used.flatMap((p) => p.x), (x) => x[0], count - half).map(([w, kind]) => ({ w, noun: false, kind })),
  ]);
}

/** Penalised score: wrong taps count against the child as much as missed nouns do. */
export const arcadeScore = (hits: number, totalNouns: number, wrong: number) => Math.max(0, Math.round((hits / (totalNouns + wrong)) * 100));

export function ArcadeReview({ missed, wrong, labels }: { missed: string[]; wrong: ArcadeItem[]; labels: { missed: string; wrong: string; perfect: string } }) {
  return (
    <div className="end-text" style={{ marginBlockStart: 10 }}>
      {missed.length > 0 && (
        <div className="tip">
          <Html as="span" html={labels.missed} />
          <WordList words={missed} />
        </div>
      )}
      {wrong.length > 0 && (
        <div className="tip pink">
          <Html as="span" html={labels.wrong} />
          <WordList words={wrong.map((x) => x.w)} />
          <div className="sub" style={{ marginBlockStart: 4 }}>
            {wrong.map((x) => `"${x.w}" – ${WHY[x.kind ?? "o"]}`).join(" · ")}
          </div>
        </div>
      )}
      {!missed.length && !wrong.length && <Html className="tip green" html={labels.perfect} />}
    </div>
  );
}
