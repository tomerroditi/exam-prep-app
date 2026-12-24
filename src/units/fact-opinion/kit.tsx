import type { ComponentType } from "react";
import { CONTENT_DIR, CONTENT_LOCALE, UNIT_ID, helpHtml, type Topic } from "../../content/fact-opinion";
import { c, cList } from "../../content/fact-opinion/strings";
import { ArcadeGame } from "../kit/arcade/Arcade";
import { isArcadeId } from "../kit/arcade/types";
import Quiz from "../kit/Quiz";
import type { ActivityProps, UnitKit } from "../kit/types";
import Basket from "./activities/Basket";
import { Asm, Chat, News, Shop } from "./activities/Scenes";
import Intro from "./activities/Intro";
import Memory from "./activities/Memory";
import Reading from "./activities/Reading";
import { Spot } from "./activities/Picks";
import { ACTIVITIES, type ActivityDef } from "./config";
import { GENERATORS, isQuizId, mixedQuestions, factOpinionArcade } from "./generators";
import Learn from "./pages/Learn";
import { RULES } from "./rules";

const OWN: Partial<Record<string, ComponentType<ActivityProps>>> = { news: News, spot: Spot, basket: Basket, chat: Chat, shop: Shop, asm: Asm, memory: Memory, read: Reading };

function activityFor(id: string, props: ActivityProps) {
  const Own = OWN[id];
  if (Own) return <Own {...props} />;
  if (isArcadeId(id)) return <ArcadeGame id={id} config={factOpinionArcade} {...props} />;
  return isQuizId(id) ? <Quiz make={(level) => GENERATORS[id](level)} {...props} /> : null;
}

/** What the unit kit needs to run the fact-and-opinion unit's shared screens. */
export const factOpinionKit: UnitKit = {
  id: UNIT_ID,
  icon: "⚖️",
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
