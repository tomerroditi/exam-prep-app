import type { ComponentType } from "react";
import { Navigate } from "react-router";
import { CONTENT_DIR, CONTENT_LOCALE, JOURNAL_FIELDS, PASS_LASHON, PASS_SHIR, UNIT_ID } from "../../content/building5";
import { c, cList } from "../../content/building5/strings";
import type { ActivityProps, UnitKit } from "../kit/types";
import FieldsForm from "../kit/building/FieldsForm";
import PassQuiz from "../kit/building/PassQuiz";
import { Lyrics, SideTexts } from "../kit/building/widgets";
import Timeline from "./activities/Timeline";
import Trail from "./activities/Trail";
import { ConcreteSheet, ContextSheet, GenderSheet, PassageNouns, PluralSheet, TapNouns } from "./activities/Sheets";
import { ACTIVITIES, activity, type ActivityId } from "./config";
import { RULES } from "./rules";

const Pass1 = (props: ActivityProps) => <PassQuiz {...props} questions={PASS_LASHON} passKey="pass.pass1" failKey="pass.fail1" />;
const Journal = (props: ActivityProps) => <FieldsForm {...props} fields={JOURNAL_FIELDS} topic="journal" send />;
const Pass3 = (props: ActivityProps) => <PassQuiz {...props} questions={PASS_SHIR} passKey="pass.pass3" failKey="pass.fail3" fold={(first) => first && <SideTexts texts={[{ label: c("f3.showSong"), content: <Lyrics beside /> }]} />} />;

// "floor2" and "group" are not played: each is an "I did it" button on its floor (pages/).
const PLAYED: Partial<Record<ActivityId, ComponentType<ActivityProps>>> = {
  tap: TapNouns,
  gender: GenderSheet,
  plural: PluralSheet,
  concrete: ConcreteSheet,
  passage: PassageNouns,
  context: ContextSheet,
  pass1: Pass1,
  timeline: Timeline,
  trail: Trail,
  pass3: Pass3,
  journal: Journal,
};

/** The building has no lesson page of its own: each floor holds its lessons. */
function NoLesson({ base }: { base: string }) {
  return <Navigate to={base} replace />;
}

/** What the unit kit needs to run building 5's play, result and class progress screens. */
export const building5Kit: UnitKit = {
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
    // A task belongs to one floor: an address with another floor plays nothing.
    return Played && activity(a.id as ActivityId).floor === props.level ? <Played {...props} /> : null;
  },
  // A floor is not a difficulty level, so the building offers no bonus games for now.
  mixedQuestions: () => [],
  resultUnit: (activityId) => c(activityId === "trail" ? "trail.unitPoints" : activityId === "journal" ? "finish.unitFields" : activityId === "timeline" ? "finish.unitInPlace" : "finish.unitCorrect"),
};
