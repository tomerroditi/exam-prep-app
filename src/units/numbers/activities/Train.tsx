import { useState } from "react";
import { trainPrizes, trainRound } from "../../../content/numbers";
import PickRound from "../../kit/PickRound";
import type { ActivityProps } from "../../kit/types";

/** The number trains: one says the number in the masculine, one in the feminine. Each word boards the right one, for a ticket. */
export default function Train(props: ActivityProps) {
  const [steps] = useState(() => trainRound(props.level));
  return <PickRound steps={steps} prizes={trainPrizes()} topic="form" {...props} />;
}
