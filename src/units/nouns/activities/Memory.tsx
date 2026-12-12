import { useState } from "react";
import { MEM } from "../../../content/nouns";
import { c } from "../../../content/nouns/strings";
import { Html, WordList } from "../../../components/ui";
import MemoryGame from "../../kit/MemoryGame";
import type { ActivityProps } from "../types";
import { shuffle } from "../util";

const PAIRS = 6;

/** Find the pairs: a word in the singular and its plural. Every try past the first six costs five points. */
export default function Memory(props: ActivityProps) {
  const [pairs] = useState(() => shuffle(MEM[props.level]).slice(0, PAIRS));
  return (
    <MemoryGame
      pairs={pairs}
      topic="number"
      helpTopic="number"
      prompt={c("memory.prompt")}
      hint={c("memory.hint")}
      sideLabels={[c("memory.singular"), c("memory.plural")]}
      score={(moves, count) => 100 - (moves - count) * 5}
      review={(moves) => (
        <div className="tip blue">
          <Html as="span" html={c("memory.done", { moves })} />
          <WordList words={pairs.map((p) => `${p[0]} ← ${p[1]}`)} />
        </div>
      )}
      {...props}
    />
  );
}
