import { useState, type ComponentType } from "react";
import { CONTENT_DIR, CONTENT_LOCALE, READ, UNIT_ID, helpHtml, type Topic } from "../../content/referents";
import { c, cList } from "../../content/referents/strings";
import { ArcadeGame } from "../kit/arcade/Arcade";
import { isArcadeId } from "../kit/arcade/types";
import PassageRound from "../kit/PassageRound";
import Quiz from "../kit/Quiz";
import type { ActivityProps, UnitKit } from "../kit/types";
import { nextInTurn } from "../kit/util";
import Mark from "./activities/Mark";
import Memory from "./activities/Memory";
import Split from "./activities/Split";
import Who from "./activities/Who";
import { ACTIVITIES } from "./config";
import { GENERATORS, isQuizId, mixedQuestions, referentsArcade } from "./generators";
import Learn from "./pages/Learn";
import { RULES } from "./rules";

/** A level's passages in turn, a different one each time. Every slot is tallied under matching the referent. */
function Reading(props: ActivityProps) {
  const [passage] = useState(() => READ[props.level][nextInTurn(`referents:${props.level}`, READ[props.level].length)]);
  return <PassageRound passage={passage} topicOf={() => "match"} helpTopic="match" {...props} />;
}

const OWN: Partial<Record<string, ComponentType<ActivityProps>>> = { who: Who, mark: Mark, split: Split, memory: Memory, read: Reading };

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
    const id = activity.id;
    const Own = OWN[id];
    if (Own) return <Own {...props} />;
    if (isArcadeId(id)) return <ArcadeGame id={id} config={referentsArcade} {...props} />;
    return isQuizId(id) ? <Quiz make={(level) => GENERATORS[id](level)} {...props} /> : null;
  },
  mixedQuestions,
  helpHtml: (topic) => helpHtml(topic as Topic),
  resultUnit: (activityId) => c(activityId === "memory" ? "finish.unitPairs" : "finish.unitCorrect"),
};
