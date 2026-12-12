import type { ComponentType } from "react";
import { CONTENT_DIR, CONTENT_LOCALE, UNIT_ID, helpHtml, type Topic } from "../../content/nouns";
import { c, cList } from "../../content/nouns/strings";
import Quiz from "../kit/Quiz";
import type { ActivityProps, UnitKit } from "../kit/types";
import Balloons from "./activities/Balloons";
import Boxes from "./activities/Boxes";
import Find from "./activities/Find";
import Memory from "./activities/Memory";
import Mole from "./activities/Mole";
import Sort from "./activities/Sort";
import { ACTIVITIES } from "./config";
import { GENERATORS, isQuizId, mixedQuestions } from "./generators";
import Learn from "./pages/Learn";
import { RULES } from "./rules";

const GAMES: Partial<Record<string, ComponentType<ActivityProps>>> = { balloons: Balloons, mole: Mole, sort: Sort, memory: Memory, boxes: Boxes, find: Find };

/** What the unit kit needs to run the nouns unit's shared screens. */
export const nounsKit: UnitKit = {
  id: UNIT_ID,
  icon: "🎈",
  locale: CONTENT_LOCALE,
  dir: CONTENT_DIR,
  rules: RULES,
  activities: ACTIVITIES,
  c,
  cList,
  Learn,
  renderActivity(activity, props) {
    const Game = GAMES[activity.id];
    if (Game) return <Game {...props} />;
    const id = activity.id;
    return isQuizId(id) ? <Quiz make={(level) => GENERATORS[id](level)} {...props} /> : null;
  },
  mixedQuestions,
  helpHtml: (topic) => helpHtml(topic as Topic),
  resultUnit: (activityId) => c(activityId === "memory" ? "finish.unitPairs" : activityId === "mole" ? "finish.unitRabbits" : "finish.unitCorrect"),
};
