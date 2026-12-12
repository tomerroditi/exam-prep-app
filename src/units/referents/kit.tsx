import type { ComponentType } from "react";
import { CONTENT_DIR, CONTENT_LOCALE, UNIT_ID } from "../../content/referents";
import { c, cList } from "../../content/referents/strings";
import Quiz from "../kit/Quiz";
import type { ActivityProps, UnitKit } from "../kit/types";
import MarkWords from "./activities/MarkWords";
import Memory from "./activities/Memory";
import PassageWho from "./activities/PassageWho";
import SplitWord from "./activities/SplitWord";
import Story from "./activities/Story";
import WhoIsIt from "./activities/WhoIsIt";
import { ACTIVITIES } from "./config";
import { GENERATORS, isQuizId, mixedQuestions } from "./generators";
import Learn from "./pages/Learn";
import { RULES } from "./rules";

const OWN: Partial<Record<string, ComponentType<ActivityProps>>> = { mark: MarkWords, split: SplitWord, passage: PassageWho, who: WhoIsIt, memory: Memory, story: Story };

/** What the unit kit needs to run the referents unit's shared screens. */
export const referentsKit: UnitKit = {
  id: UNIT_ID,
  icon: "🕵️",
  locale: CONTENT_LOCALE,
  dir: CONTENT_DIR,
  rules: RULES,
  activities: ACTIVITIES,
  c,
  cList,
  Learn,
  renderActivity(activity, props) {
    const Own = OWN[activity.id];
    if (Own) return <Own {...props} />;
    const id = activity.id;
    return isQuizId(id) ? <Quiz make={() => GENERATORS[id]()} {...props} /> : null;
  },
  mixedQuestions,
  resultUnit: (activityId) => c(activityId === "memory" ? "finish.unitPairs" : "finish.unitCorrect"),
};
