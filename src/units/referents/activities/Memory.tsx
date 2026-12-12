import { PAIRS } from "../../../content/referents";
import { c } from "../../../content/referents/strings";
import MemoryGame from "../../kit/MemoryGame";
import type { ActivityProps } from "../../kit/types";

/** Find the pairs: a word with a possessive ending and the same in two words. Eight tries for eight pairs is a full score and more. */
export default function Memory(props: ActivityProps) {
  return <MemoryGame pairs={PAIRS} topic="possessive" prompt={c("memory.prompt")} score={(moves, pairs) => Math.round((pairs / moves) * 100 * 1.25)} foundNote={([oneWord, twoWords]) => `${oneWord} = ${twoWords}`} {...props} />;
}
