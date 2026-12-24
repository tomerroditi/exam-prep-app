import { useState } from "react";
import { kindPrizes, kindRound } from "../../../content/idioms";
import PickRound from "../../kit/PickRound";
import type { ActivityProps } from "../../kit/types";

/** Two doors: the bold phrase in a sentence goes through the door of the literal or of the figurative meaning, for a key. */
export function Kind(props: ActivityProps) {
  const [steps] = useState(() => kindRound(props.level));
  return <PickRound steps={steps} prizes={kindPrizes(steps.length)} topic="lit" {...props} />;
}
