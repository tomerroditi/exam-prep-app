import { useState } from "react";
import { kindPrizes, kindRound, spotPrizes, spotRound } from "../../../content/adjectives";
import PickRound from "../../kit/PickRound";
import type { ActivityProps } from "../../kit/types";

/** Two doors: a word goes through the door of the nouns or of the adjectives, for a key. */
export function Kind(props: ActivityProps) {
  const [steps] = useState(() => kindRound(props.level));
  return <PickRound steps={steps} prizes={kindPrizes()} topic="id" {...props} />;
}

/** The detective's flashlight: tap the adjective among a sentence's words. */
export function Spot(props: ActivityProps) {
  const [steps] = useState(() => spotRound(props.level));
  return <PickRound steps={steps} prizes={spotPrizes()} topic="id" {...props} />;
}
