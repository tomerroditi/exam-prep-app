import type { ComponentType } from "react";
import { Navigate } from "react-router";
import { CONTENT_DIR, CONTENT_LOCALE, KTIVA_FIELDS, PASS_LASHON, PASS_SHIR, UNIT_ID } from "../../content/hanukkah";
import { c, cList } from "../../content/hanukkah/strings";
import FieldsForm from "../kit/building/FieldsForm";
import PassQuiz from "../kit/building/PassQuiz";
import type { ActivityProps, UnitKit } from "../kit/types";
import { ACTIVITIES, type ActivityId } from "./config";
import { TextsFold } from "./pages/Texts";
import { RULES } from "./rules";

const Pass1 = (props: ActivityProps) => <PassQuiz {...props} questions={PASS_LASHON} passKey="pass.pass1" failKey="pass.fail1" />;
const Pass3 = (props: ActivityProps) => <PassQuiz {...props} questions={PASS_SHIR} passKey="pass.pass3" failKey="pass.fail3" fold={(first) => <TextsFold open={first} />} />;
const Ktiva = (props: ActivityProps) => <FieldsForm {...props} fields={KTIVA_FIELDS} topic="writing" />;

// The practice tasks are not played here: they sit on the floor pages (pages/Floors.tsx), and so
// does the "I finished" button of floor 2.
const PLAYED: Partial<Record<ActivityId, ComponentType<ActivityProps>>> = { pass1: Pass1, pass3: Pass3, ktiva: Ktiva };

/** The building has no lesson page of its own: each floor holds its lessons. */
function NoLesson({ base }: { base: string }) {
  return <Navigate to={base} replace />;
}

/** What the unit kit needs to run the Hanukkah building's play, result and class progress screens. */
export const hanukkahKit: UnitKit = {
  id: UNIT_ID,
  icon: "🕎",
  locale: CONTENT_LOCALE,
  dir: CONTENT_DIR,
  rules: RULES,
  activities: ACTIVITIES,
  c,
  cList,
  Learn: NoLesson,
  levelName: (level) => c("floors.name", { n: level + 1 }),
  mapOnly: true,
  renderActivity(a, props) {
    const Played = PLAYED[a.id as ActivityId];
    const def = ACTIVITIES.find((x) => x.id === a.id);
    // A task belongs to one floor: an address with another floor plays nothing.
    return Played && def?.floor === props.level ? <Played {...props} /> : null;
  },
  // A floor is not a difficulty level, so the building offers no bonus games for now.
  mixedQuestions: () => [],
  resultUnit: (activityId) => c(activityId === "ktiva" ? "finish.unitFields" : activityId === "order" || activityId === "st22" ? "finish.unitInPlace" : "finish.unitCorrect"),
};
