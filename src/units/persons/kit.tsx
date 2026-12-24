import { useState } from "react";
import { CONTENT_DIR, CONTENT_LOCALE, READ, UNIT_ID, helpHtml, type Topic } from "../../content/persons";
import { c, cList } from "../../content/persons/strings";
import { ArcadeGame } from "../kit/arcade/Arcade";
import { isArcadeId } from "../kit/arcade/types";
import PassageRound from "../kit/PassageRound";
import Quiz from "../kit/Quiz";
import type { ActivityProps, UnitKit } from "../kit/types";
import { nextInTurn } from "../kit/util";
import { ACTIVITIES } from "./config";
import { GENERATORS, isQuizId, mixedQuestions, personsArcade } from "./generators";
import Learn from "./pages/Learn";
import { RULES } from "./rules";

/** A level's passages in turn, a different one each time. Every slot is tallied under the reading topic. */
function Reading(props: ActivityProps) {
  const [passage] = useState(() => READ[props.level][nextInTurn(`persons:${props.level}`, READ[props.level].length)]);
  return <PassageRound passage={passage} topicOf={() => "read"} helpTopic="read" {...props} />;
}

/** What the unit kit needs to run the persons, tenses and imperative unit's shared screens. */
export const personsKit: UnitKit = {
  id: UNIT_ID,
  icon: "🗣️",
  locale: CONTENT_LOCALE,
  dir: CONTENT_DIR,
  rules: RULES,
  activities: ACTIVITIES,
  c,
  cList,
  Learn,
  renderActivity(activity, props) {
    const id = activity.id;
    if (id === "read") return <Reading {...props} />;
    if (isArcadeId(id)) return <ArcadeGame id={id} config={personsArcade} {...props} />;
    return isQuizId(id) ? <Quiz make={(level) => GENERATORS[id](level)} {...props} /> : null;
  },
  mixedQuestions,
  helpHtml: (topic) => helpHtml(topic as Topic),
};
