import { useState } from "react";
import { Html } from "../../../components/ui";
import { memoryPairs, memoryScore } from "../../../content/homonyms";
import { c } from "../../../content/homonyms/strings";
import MemoryGame from "../../kit/MemoryGame";
import type { ActivityProps } from "../../kit/types";

/** Six pairs, each two words that sound the same and are written differently. Nine tries is a full score. */
export default function Memory(props: ActivityProps) {
  const [pairs] = useState(() => memoryPairs(props.level));
  return (
    <MemoryGame
      pairs={pairs}
      topic="hp"
      helpTopic="hp"
      prompt={c("memory.prompt")}
      score={(moves) => memoryScore(moves)}
      review={(moves) => <Html className="tip blue rt-review" html={c("memory.review", { moves, pairs: pairs.map((p) => p.join(" + ")).join(" · ") })} />}
      {...props}
    />
  );
}
