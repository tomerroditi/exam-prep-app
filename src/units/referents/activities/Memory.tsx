import { useState } from "react";
import { memoryScore, possessives } from "../../../content/referents";
import { c } from "../../../content/referents/strings";
import MemoryGame from "../../kit/MemoryGame";
import type { ActivityProps } from "../../kit/types";

/** Six pairs: a word with a possessive ending and the same in two words. Nine tries is a full score. */
export default function Memory(props: ActivityProps) {
  const [pairs] = useState(() => possessives(props.level, 6).map((p) => [p.w, p.full] as const));
  return <MemoryGame pairs={pairs} topic="own" helpTopic="own" prompt={c("memory.prompt")} score={(moves) => memoryScore(moves)} foundNote={([oneWord, twoWords]) => `${oneWord} = ${twoWords}`} {...props} />;
}
