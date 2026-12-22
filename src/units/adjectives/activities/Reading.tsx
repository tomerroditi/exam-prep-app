import { useState } from "react";
import { READ } from "../../../content/adjectives";
import PassageRound from "../../kit/PassageRound";
import type { ActivityProps } from "../../kit/types";
import { nextInTurn } from "../../kit/util";

/** Reading and understanding: choose the adjective that agrees in each slot, then answer questions. A level's passages in turn. */
export default function Reading(props: ActivityProps) {
  const [passage] = useState(() => READ[props.level][nextInTurn(`adjectives:${props.level}`, READ[props.level].length)]);
  return <PassageRound passage={passage} topicOf={() => "agree"} helpTopic="agree" {...props} />;
}
