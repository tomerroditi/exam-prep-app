import { useState, type ComponentType } from "react";
import { CONTENT_DIR, CONTENT_LOCALE, READ, UNIT_ID, helpHtml, type Topic } from "../../content/homonyms";
import { c, cList } from "../../content/homonyms/strings";
import { ArcadeGame } from "../kit/arcade/Arcade";
import { isArcadeId } from "../kit/arcade/types";
import PassageRound from "../kit/PassageRound";
import Quiz from "../kit/Quiz";
import type { ActivityProps, UnitKit } from "../kit/types";
import { nextInTurn } from "../kit/util";
import Intro from "./activities/Intro";
import Memory from "./activities/Memory";
import { Doors, Mail } from "./activities/Picks";
import { ACTIVITIES, type ActivityDef } from "./config";
import { GENERATORS, homonymsArcade, isQuizId, mixedQuestions } from "./generators";
import Learn from "./pages/Learn";
import { RULES } from "./rules";

/** A level's passages in turn, a different one each time. Every slot is a homophone, tallied as one. */
function Reading(props: ActivityProps) {
  const [passage] = useState(() => READ[props.level][nextInTurn(`homonyms:${props.level}`, READ[props.level].length)]);
  return <PassageRound passage={passage} topicOf={() => "hp"} helpTopic="kind" {...props} />;
}

const OWN: Partial<Record<string, ComponentType<ActivityProps>>> = { doors: Doors, mail: Mail, memory: Memory, read: Reading };
const ARCADE = { wheel: homonymsArcade("wheel"), wheelP: homonymsArcade("wheelP") };

function activityFor(id: string, props: ActivityProps) {
  const Own = OWN[id];
  if (Own) return <Own {...props} />;
  // Her second wheel is the same game asking what a homophone means.
  if (id === "wheelP") return <ArcadeGame id="wheel" config={ARCADE.wheelP} {...props} />;
  if (isArcadeId(id)) return <ArcadeGame id={id} config={ARCADE.wheel} {...props} />;
  return isQuizId(id) ? <Quiz make={(level) => GENERATORS[id](level)} {...props} /> : null;
}

/** What the unit kit needs to run the homonyms unit's shared screens. */
export const homonymsKit: UnitKit = {
  id: UNIT_ID,
  icon: "👀",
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
