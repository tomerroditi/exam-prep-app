import type { ReactNode } from "react";
import type { Topic } from "../../content/nouns";
import type { Tally } from "./util";

export interface ActivityResult {
  correct: number;
  total: number;
  /** Overrides correct/total when the game scores differently (penalties, move counts). */
  score?: number;
  topics: Tally;
  /** Extra review block shown on the result screen. */
  extra?: ReactNode;
}

export interface ActivityProps {
  level: number;
  onFinish: (result: ActivityResult) => void;
  onHelp: (topic: Topic) => void;
}

export interface Question {
  topic: Topic;
  /** The word or sentence being asked about; used to avoid repeats in mixed rounds. */
  key: string;
  head: string;
  body: ReactNode;
  opts: string[];
  ans: string;
  /** Explanation HTML (trusted unit content). */
  after: string;
  optsClass?: "one" | "three";
}
