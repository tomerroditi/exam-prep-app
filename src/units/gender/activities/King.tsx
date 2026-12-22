import { useState } from "react";
import { kingPrizes, kingRound } from "../../../content/gender";
import PickRound from "../../kit/PickRound";
import type { ActivityProps } from "../../kit/types";

/** The kingdoms' gate: a word comes to the gate and goes into the kingdom of the masculine or the feminine, for a crown. */
export default function King(props: ActivityProps) {
  const [steps] = useState(() => kingRound(props.level));
  return <PickRound steps={steps} prizes={kingPrizes()} topic="gen" {...props} />;
}
