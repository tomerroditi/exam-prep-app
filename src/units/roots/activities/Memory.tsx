import { useState } from "react";
import { memoryPairs, memoryScore } from "../../../content/roots";
import { c } from "../../../content/roots/strings";
import MemoryGame from "../../kit/MemoryGame";
import type { ActivityProps } from "../../kit/types";
import { Html } from "../../../components/ui";

/** Six pairs, each two words of one family. Nine tries is a full score. */
export default function Memory(props: ActivityProps) {
  const [pairs] = useState(() => memoryPairs(props.level));
  return (
    <MemoryGame
      pairs={pairs}
      topic="fam"
      helpTopic="fam"
      prompt={c("memory.prompt")}
      score={(moves) => memoryScore(moves)}
      foundNote={([a, b]) => `${a} + ${b}`}
      review={(moves) => <Html className="tip blue rt-review" html={c("memory.review", { moves, pairs: pairs.map((p) => p.join(" + ")).join(" · ") })} />}
      {...props}
    />
  );
}
