import { useState } from "react";
import { kindPrizes, kindRound, spotPrizes, spotRound } from "../../../content/synonyms";
import PickRound from "../../kit/PickRound";
import type { ActivityProps } from "../../kit/types";

/** Two doors: a pair of words goes through the door of the synonyms or of the opposites, for a key. */
export function Kind(props: ActivityProps) {
  const [steps] = useState(() => kindRound(props.level));
  return <PickRound steps={steps} prizes={kindPrizes()} topic="syn" {...props} />;
}

/** The detective's flashlight: tap the synonym or the opposite among a sentence's words. */
export function Spot(props: ActivityProps) {
  const [steps] = useState(() => spotRound(props.level));
  return <PickRound steps={steps} prizes={spotPrizes()} topic="opp" {...props} />;
}
