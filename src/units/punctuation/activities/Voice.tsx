import { useState } from "react";
import { voicePrizes, voiceRound } from "../../../content/punctuation";
import PickRound from "../../kit/PickRound";
import type { ActivityProps } from "../../kit/types";

/** The voice director: how should the actor say the line? Telling, asking or calling out, for a star. */
export default function Voice(props: ActivityProps) {
  const [steps] = useState(() => voiceRound(props.level));
  return <PickRound steps={steps} prizes={voicePrizes()} topic="end" {...props} />;
}
