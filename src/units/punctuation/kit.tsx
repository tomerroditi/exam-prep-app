import type { ComponentType } from "react";
import { CONTENT_DIR, CONTENT_LOCALE, UNIT_ID, helpHtml, type Topic } from "../../content/punctuation";
import { c, cList } from "../../content/punctuation/strings";
import { ArcadeGame } from "../kit/arcade/Arcade";
import { isArcadeId } from "../kit/arcade/types";
import Quiz from "../kit/Quiz";
import type { ActivityProps, UnitKit } from "../kit/types";
import Comma from "./activities/Comma";
import Intro from "./activities/Intro";
import Memory from "./activities/Memory";
import Reading from "./activities/Reading";
import Storm from "./activities/Storm";
import Voice from "./activities/Voice";
import { ACTIVITIES, type ActivityDef } from "./config";
import { GENERATORS, isQuizId, mixedQuestions, punctuationArcade } from "./generators";
import Learn from "./pages/Learn";
import { RULES } from "./rules";

const OWN: Partial<Record<string, ComponentType<ActivityProps>>> = { voice: Voice, comma: Comma, storm: Storm, memory: Memory, read: Reading };

function activityFor(id: string, props: ActivityProps) {
  const Own = OWN[id];
  if (Own) return <Own {...props} />;
  if (isArcadeId(id)) return <ArcadeGame id={id} config={punctuationArcade} {...props} />;
  return isQuizId(id) ? <Quiz make={(level) => GENERATORS[id](level)} {...props} /> : null;
}

/** What the unit kit needs to run the punctuation unit's shared screens. */
export const punctuationKit: UnitKit = {
  id: UNIT_ID,
  icon: "❗",
  locale: CONTENT_LOCALE,
  dir: CONTENT_DIR,
  rules: RULES,
  activities: ACTIVITIES,
  c,
  cList,
  Learn,
  renderActivity(activity, props) {
    // Signs are drawn in the body font (`.ps-unit`): the heading font has no clear punctuation.
    const play = <div className="ps-unit">{activityFor(activity.id, props)}</div>;
    return (activity as ActivityDef).intro ? (
      <Intro act={activity} onHelp={props.onHelp}>
        {play}
      </Intro>
    ) : (
      play
    );
  },
  mixedQuestions,
  helpHtml: (topic) => helpHtml(topic as Topic),
  resultUnit: (activityId) => c(activityId === "memory" ? "finish.unitPairs" : "finish.unitCorrect"),
};
