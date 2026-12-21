import { useState } from "react";
import { Html } from "../../../components/ui";
import { memoryPairs, memoryScore } from "../../../content/punctuation";
import { c } from "../../../content/punctuation/strings";
import MemoryGame from "../../kit/MemoryGame";
import type { ActivityProps } from "../../kit/types";

/** Six pairs: a sign and its name at the easy level, a sign and its role after that. Nine tries is a full score. */
export default function Memory(props: ActivityProps) {
  const [pairs] = useState(() => memoryPairs(props.level));
  return (
    <MemoryGame
      pairs={pairs}
      topic="all"
      helpTopic="all"
      prompt={c(props.level === 0 ? "memory.promptNames" : "memory.prompt")}
      score={(moves) => memoryScore(moves)}
      review={(moves) => <Html className="tip blue rt-review" html={c("memory.review", { moves, pairs: pairs.map((p) => p.join(" + ")).join(" · ") })} />}
      {...props}
    />
  );
}
