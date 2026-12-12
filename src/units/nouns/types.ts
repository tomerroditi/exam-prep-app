import type { Topic } from "../../content/nouns";
import type { Question as KitQuestion } from "../kit/types";

export type { ActivityProps, ActivityResult } from "../kit/types";

/** A question of this unit: its topic is one of the unit's own. */
export type Question = KitQuestion & { topic: Topic };
