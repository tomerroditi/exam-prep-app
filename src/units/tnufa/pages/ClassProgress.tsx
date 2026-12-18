import { CONTENT_DIR, CONTENT_LOCALE, UNIT_ID } from "../../../content/tnufa/meta";
import { c, cList } from "../../../content/tnufa/strings";
import KitClassProgress from "../../kit/ClassProgress";
import type { UnitKit } from "../../kit/types";
import type { UnitClassProgressProps } from "../../types";
import { ACTIVITIES, RULES } from "../config";

// The teacher's table reads only the bank's names, rules and strings; the rest of a kit is for play screens it does not have.
const kit: UnitKit = {
  id: UNIT_ID,
  icon: "📝",
  locale: CONTENT_LOCALE,
  dir: CONTENT_DIR,
  rules: RULES,
  activities: ACTIVITIES,
  c,
  cList,
  Learn: () => null,
  renderActivity: () => null,
  mixedQuestions: () => [],
};

export default function ClassProgress(props: UnitClassProgressProps) {
  return <KitClassProgress kit={kit} {...props} />;
}
