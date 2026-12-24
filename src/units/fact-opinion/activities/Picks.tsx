import { useState } from "react";
import { spotPrizes, spotRound } from "../../../content/fact-opinion";
import PickRound from "../../kit/PickRound";
import type { ActivityProps } from "../../kit/types";

/** The detective's flashlight: three sentences of a passage, tap the one that is an opinion. */
export function Spot(props: ActivityProps) {
  const [steps] = useState(() => spotRound(props.level));
  return <PickRound steps={steps} prizes={spotPrizes()} topic="fo" {...props} />;
}
