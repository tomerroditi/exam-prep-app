import KitClassProgress from "../../kit/ClassProgress";
import type { UnitClassProgressProps } from "../../types";
import { nounsKit } from "../kit";

/** The teacher's view of one class in the nouns unit. */
export default function ClassProgress(props: UnitClassProgressProps) {
  return <KitClassProgress kit={nounsKit} {...props} />;
}
