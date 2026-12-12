import { Fragment, useRef, useState, type ReactNode } from "react";
import type { TopicTally } from "../data/types";
import type { BonusGameProps } from "./types";

/**
 * Walks a bonus game through its round: one of the unit's questions at a time, a tally per
 * topic, and `onFinish` after the last one. `afterNext` runs when the child moves on.
 */
export function useBonusRound({ round, onFinish }: Pick<BonusGameProps, "round" | "onFinish">, afterNext?: () => void) {
  const [index, setIndex] = useState(0);
  const [results, setResults] = useState<boolean[]>([]);
  const tally = useRef<Record<string, TopicTally>>({});
  const correct = results.filter(Boolean).length;
  const answered = results.length > index;

  const card: ReactNode = (
    <Fragment key={index}>
      {round.card(index, {
        last: index + 1 >= round.length,
        onAnswer: (ok) => {
          const sum = (tally.current[round.topicOf(index)] ??= { ok: 0, bad: 0 });
          if (ok) sum.ok++;
          else sum.bad++;
          setResults((list) => [...list, ok]);
        },
        onNext: () => {
          afterNext?.();
          if (index + 1 < round.length) setIndex(index + 1);
          else onFinish({ correct, total: round.length, topics: tally.current });
        },
      })}
    </Fragment>
  );

  return {
    index,
    results,
    correct,
    /** The current question has been answered and its explanation is showing. */
    answered,
    /** How the current question was answered, once it has been. */
    lastOk: answered ? results[index] : null,
    card,
  };
}
