import { useState } from "react";
import { STORIES } from "../../../content/referents";
import PassageRound from "../../kit/PassageRound";
import type { ActivityProps } from "../../kit/types";
import { pick } from "../../kit/util";

/** "Fixing repeats": one of the short stories, with a referent to choose in every gap. */
export default function Story(props: ActivityProps) {
  const [story] = useState(() => pick(STORIES));
  return <PassageRound passage={{ ...story, q: [] }} topicOf={() => "agree"} {...props} />;
}
