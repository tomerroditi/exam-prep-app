import { useState } from "react";
import { READ } from "../../../content/idioms";
import PassageRound from "../../kit/PassageRound";
import type { ActivityProps } from "../../kit/types";
import { nextInTurn } from "../../kit/util";

/** Reading and understanding: choose the word that fits each slot, then answer questions. A level's passages in turn. Every slot and answer is tallied under expressions. */
export default function Reading(props: ActivityProps) {
  const [passage] = useState(() => READ[props.level][nextInTurn(`idioms:${props.level}`, READ[props.level].length)]);
  return <PassageRound passage={passage} topicOf={() => "idi"} helpTopic="idi" {...props} />;
}
