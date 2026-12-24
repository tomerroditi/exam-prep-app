import type { ComponentType } from "react";
import { Navigate } from "react-router";
import { CONTENT_DIR, CONTENT_LOCALE, PASS_LASHON, PASS_SHIR, STORY_FIELDS, UNIT_ID } from "../../content/building4";
import { c, cList } from "../../content/building4/strings";
import FieldsForm from "../kit/building/FieldsForm";
import PassQuiz from "../kit/building/PassQuiz";
import { LyricsFold } from "../kit/building/widgets";
import type { ActivityProps, UnitKit } from "../kit/types";
import { SplitPossessive, TapReferents } from "./activities/Sheets";
import { ACTIVITIES, type ActivityId } from "./config";
import { RULES } from "./rules";

const Pass1 = (props: ActivityProps) => <PassQuiz {...props} questions={PASS_LASHON} passKey="pass.pass1" failKey="pass.fail1" />;
const Pass3 = (props: ActivityProps) => <PassQuiz {...props} questions={PASS_SHIR} passKey="pass.pass3" failKey="pass.fail3" fold={() => <LyricsFold />} />;
const Story = (props: ActivityProps) => <FieldsForm {...props} fields={STORY_FIELDS} topic="story" />;

// "floor2" is not played: it is the button at the end of floor 2 (pages/Floors.tsx).
const PLAYED: Partial<Record<ActivityId, ComponentType<ActivityProps>>> = { tapr: TapReferents, split: SplitPossessive, pass1: Pass1, pass3: Pass3, story: Story };

/** The building has no lesson page of its own: each floor holds its lessons. */
function NoLesson({ base }: { base: string }) {
  return <Navigate to={base} replace />;
}

/** What the unit kit needs to run building 4's play, result and class progress screens. */
export const building4Kit: UnitKit = {
  id: UNIT_ID,
  icon: "🏢",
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
  resultUnit: (activityId) => c(activityId === "story" ? "finish.unitFields" : activityId === "tapr" ? "finish.unitSentences" : "finish.unitCorrect"),
};
