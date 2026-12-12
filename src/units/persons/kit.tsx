import { CONTENT_DIR, CONTENT_LOCALE, READ, UNIT_ID, helpHtml, type Topic } from "../../content/persons";
import { c, cList } from "../../content/persons/strings";
import PassageRound from "../kit/PassageRound";
import Quiz from "../kit/Quiz";
import type { UnitKit } from "../kit/types";
import { ACTIVITIES } from "./config";
import { GENERATORS, isQuizId, mixedQuestions } from "./generators";
import Learn from "./pages/Learn";
import { RULES } from "./rules";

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
    // Every slot of the passage is tallied under the reading topic.
    if (activity.id === "read") return <PassageRound passage={READ[props.level]} topicOf={() => "read"} helpTopic="read" {...props} />;
    const id = activity.id;
    return isQuizId(id) ? <Quiz make={(level) => GENERATORS[id](level)} {...props} /> : null;
  },
  mixedQuestions,
  helpHtml: (topic) => helpHtml(topic as Topic),
};
