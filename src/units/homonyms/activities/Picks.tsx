import { useState } from "react";
import { doorsPrizes, doorsRound, mailRound } from "../../../content/homonyms";
import PickRound from "../../kit/PickRound";
import type { ActivityProps } from "../../kit/types";

/** Two doors: open the one with the right reading of the word in the sentence. */
export function Doors(props: ActivityProps) {
  const [round] = useState(() => ({ steps: doorsRound(props.level), prizes: doorsPrizes() }));
  return <PickRound steps={round.steps} prizes={round.prizes} topic="hg" {...props} />;
}

/** The mailboxes: send each letter to the box with the right spelling of its missing word. */
export function Mail(props: ActivityProps) {
  const [steps] = useState(() => mailRound(props.level));
  return <PickRound steps={steps} prizes={[]} topic="hp" {...props} />;
}
