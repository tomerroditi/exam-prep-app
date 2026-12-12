import type { Topic } from "../../content/nouns";
import type { TopicTally } from "../../data/types";

export { pick, record, shuffle, useTimers } from "../kit/util";

export type Tally = Partial<Record<Topic, TopicTally>>;
