import { useCallback, useEffect, useRef } from "react";
import type { Topic } from "../../content/nouns";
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

export type Tally = Partial<Record<Topic, TopicTally>>;
export function record(tally: Tally, topic: Topic, ok: boolean) {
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
