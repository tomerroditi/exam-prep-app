import { useState, type ComponentType } from "react";
import { CONTENT_DIR, CONTENT_LOCALE, READ, UNIT_ID, helpHtml, type Topic } from "../../content/roots";
import { c, cList } from "../../content/roots/strings";
import { ArcadeGame } from "../kit/arcade/Arcade";
import { isArcadeId } from "../kit/arcade/types";
import PassageRound from "../kit/PassageRound";
import Quiz from "../kit/Quiz";
import type { ActivityProps, UnitKit } from "../kit/types";
import { nextInTurn } from "../kit/util";
import Gaps from "./activities/Gaps";
import Hide from "./activities/Hide";
import Intro from "./activities/Intro";
import Memory from "./activities/Memory";
import Mine from "./activities/Mine";
import Tower from "./activities/Tower";
import { ACTIVITIES, type ActivityDef } from "./config";
import { GENERATORS, isQuizId, mixedQuestions, rootsArcade } from "./generators";
import Learn from "./pages/Learn";
import { RULES } from "./rules";

/** A level's passages in turn, a different one each time. Every slot is tallied under the word that fits. */
function Reading(props: ActivityProps) {
  const [passage] = useState(() => READ[props.level][nextInTurn(`roots:${props.level}`, READ[props.level].length)]);
  return <PassageRound passage={passage} topicOf={() => "noun"} helpTopic="noun" {...props} />;
}

const OWN: Partial<Record<string, ComponentType<ActivityProps>>> = { mine: Mine, tower: Tower, hide: Hide, gaps: Gaps, memory: Memory, read: Reading };

function activityFor(id: string, props: ActivityProps) {
  const Own = OWN[id];
  if (Own) return <Own {...props} />;
  if (isArcadeId(id)) return <ArcadeGame id={id} config={rootsArcade} {...props} />;
  return isQuizId(id) ? <Quiz make={(level) => GENERATORS[id](level)} {...props} /> : null;
}

/** What the unit kit needs to run the roots unit's shared screens. */
export const rootsKit: UnitKit = {
  id: UNIT_ID,
  icon: "🌱",
  locale: CONTENT_LOCALE,
  dir: CONTENT_DIR,
  rules: RULES,
  activities: ACTIVITIES,
  c,
  cList,
  Learn,
  renderActivity(activity, props) {
    const play = activityFor(activity.id, props);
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
