import { useState } from "react";
import { Html } from "../../../components/ui";
import { memoryPairs, memoryScore } from "../../../content/gender";
import { c } from "../../../content/gender/strings";
import MemoryGame from "../../kit/MemoryGame";
import type { ActivityProps } from "../../kit/types";

/** Six pairs: a noun in the singular and the same noun in the plural. Nine tries is a full score. */
export default function Memory(props: ActivityProps) {
  const [pairs] = useState(() => memoryPairs(props.level));
  return (
    <MemoryGame
      pairs={pairs}
      topic="num"
      helpTopic="num"
      prompt={c("memory.prompt")}
      score={(moves) => memoryScore(moves)}
      review={(moves) => <Html className="tip blue rt-review" html={c("memory.review", { moves, pairs: pairs.map((p) => p.join(", ")).join(" · ") })} />}
      {...props}
    />
  );
}
