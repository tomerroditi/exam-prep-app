import { c, cList } from "../../content/connectives/strings";
import { useState } from "react";
import { CATS, CONTENT_DIR, CONTENT_LOCALE, READ, UNIT_ID, categoryOf, helpHtml } from "../../content/connectives";
import { ArcadeGame } from "../kit/arcade/Arcade";
import { isArcadeId } from "../kit/arcade/types";
import PassageRound from "../kit/PassageRound";
import Quiz from "../kit/Quiz";
import type { ActivityProps, UnitKit } from "../kit/types";
import { nextInTurn } from "../kit/util";
import { ACTIVITIES } from "./config";
import { GENERATORS, connectivesArcade, isQuizId, mixedQuestions, type Question } from "./generators";
import { MissedWords } from "./MissedWords";
import Learn from "./pages/Learn";
import { RULES } from "./rules";

/** A level's passages in turn, a different one each time. A slot is tallied under its connective's group. */
function Reading(props: ActivityProps) {
  const [passage] = useState(() => READ[props.level][nextInTurn(`connectives:${props.level}`, READ[props.level].length)]);
  return <PassageRound passage={passage} topicOf={categoryOf} missedNote={(word) => `(${CATS[categoryOf(word) ?? "add"].n})`} extra={(missed) => <MissedWords words={missed} />} {...props} />;
}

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
    const id = activity.id;
    if (id === "read") return <Reading {...props} />;
    if (isArcadeId(id)) return <ArcadeGame id={id} config={connectivesArcade} {...props} />;
    return isQuizId(id) ? <Quiz make={(level) => GENERATORS[id](level)} {...props} /> : null;
  },
  mixedQuestions,
  // One explanation for every topic, as in the author's app.
  helpHtml: () => helpHtml(),
  levelDesc: (level) => cList("levelDesc")[level],
  reviewMissed: (missed) => <MissedWords words={(missed as Question[]).map((q) => q.word)} />,
};
