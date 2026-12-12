import { CONTENT_DIR, CONTENT_LOCALE, UNIT_ID } from "../../content/connectives";
import { c, cList } from "../../content/connectives/strings";
import Quiz from "../kit/Quiz";
import type { UnitKit } from "../kit/types";
import Reading from "./activities/Reading";
import { ACTIVITIES } from "./config";
import { GENERATORS, isQuizId, mixedQuestions, type Question } from "./generators";
import { MissedWords } from "./MissedWords";
import Learn from "./pages/Learn";
import { RULES } from "./rules";

/** What the unit kit needs to run the connectives unit's shared screens. */
export const connectivesKit: UnitKit = {
  id: UNIT_ID,
  icon: "🌈",
  locale: CONTENT_LOCALE,
  dir: CONTENT_DIR,
  rules: RULES,
  activities: ACTIVITIES,
  c,
  cList,
  Learn,
  renderActivity(activity, props) {
    if (activity.id === "read") return <Reading {...props} />;
    const id = activity.id;
    return isQuizId(id) ? <Quiz make={(level) => GENERATORS[id](level)} {...props} /> : null;
  },
  mixedQuestions,
  levelDesc: (level) => cList("levelDesc")[level],
  reviewMissed: (missed) => <MissedWords words={(missed as Question[]).map((q) => q.word)} />,
};
