import { useState } from "react";
import { Html } from "../../../components/ui";
import { memoryPairs, memoryScore } from "../../../content/fact-opinion";
import { c } from "../../../content/fact-opinion/strings";
import MemoryGame from "../../kit/MemoryGame";
import type { ActivityProps } from "../../kit/types";

/** Six pairs: a fact and an opinion on the same subject. Nine tries is a full score. */
export default function Memory(props: ActivityProps) {
  const [pairs] = useState(() => memoryPairs(props.level));
  return (
    <MemoryGame
      pairs={pairs}
      topic="fo"
      helpTopic="fo"
      prompt={c("memory.prompt")}
      score={(moves) => memoryScore(moves)}
      review={(moves) => <Html className="tip blue rt-review" html={c("memory.review", { moves, pairs: pairs.map(([f, o]) => c("memory.pair", { f, o })).join("") })} />}
      {...props}
    />
  );
}
