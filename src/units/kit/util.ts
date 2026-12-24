import { useCallback, useEffect, useRef } from "react";
import type { TopicTally } from "../../data/types";

export function shuffle<T>(input: readonly T[]): T[] {
  const a = input.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export const pick = <T,>(a: readonly T[]): T => a[Math.floor(Math.random() * a.length)];

/**
 * A mixed round: the same number of questions from each list, never the same key twice. A list
 * that runs short (its questions were already asked by another list) is topped up from the rest.
 */
export function mixRound<Q extends { key: string }>(lists: Q[][], count: number): Q[] {
  const perList = Math.ceil(count / lists.length);
  const seen = new Set<string>();
  const round: Q[] = [];
  const spare: Q[] = [];
  for (const list of lists) {
    let taken = 0;
    for (const q of list) {
      if (seen.has(q.key)) continue;
      if (taken === perList) {
        spare.push(q);
        continue;
      }
      seen.add(q.key);
      round.push(q);
      taken++;
    }
  }
  for (const q of spare) {
    if (round.length >= count) break;
    if (seen.has(q.key)) continue;
    seen.add(q.key);
    round.push(q);
  }
  return shuffle(round).slice(0, count);
}

/** Adds one answer to a round's tally for a topic. */
export function record<T extends string>(tally: Partial<Record<T, TopicTally>>, topic: T, ok: boolean) {
  const t = (tally[topic] ??= { ok: 0, bad: 0 });
  if (ok) t.ok++;
  else t.bad++;
}

/** setTimeout that is cancelled when the component unmounts, so a game never fires after leaving. */
export function useTimers() {
  const ids = useRef<number[]>([]);
  useEffect(() => () => ids.current.forEach((id) => clearTimeout(id)), []);
  return useCallback((fn: () => void, ms: number) => {
    ids.current.push(window.setTimeout(fn, ms));
  }, []);
}

const turns = new Map<string, number>();
/**
 * The next of `count` items in turn, starting at a random one: the author's apps give a child a
 * different passage each time they replay. Kept in memory only, never per child.
 */
export function nextInTurn(key: string, count: number): number {
  const i = ((turns.get(key) ?? Math.floor(Math.random() * count)) + 1) % count;
  turns.set(key, i);
  return i;
}
