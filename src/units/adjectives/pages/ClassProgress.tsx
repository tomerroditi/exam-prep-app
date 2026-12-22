import KitClassProgress from "../../kit/ClassProgress";
import type { UnitClassProgressProps } from "../../types";
import { adjectivesKit } from "../kit";

/** The teacher's view of one class in the adjectives unit. */
export default function ClassProgress(props: UnitClassProgressProps) {
  return <KitClassProgress kit={adjectivesKit} {...props} />;
}
