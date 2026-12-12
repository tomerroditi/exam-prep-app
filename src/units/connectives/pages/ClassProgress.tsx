import KitClassProgress from "../../kit/ClassProgress";
import type { UnitClassProgressProps } from "../../types";
import { connectivesKit } from "../kit";

/** The teacher's view of one class in the connectives unit. */
export default function ClassProgress(props: UnitClassProgressProps) {
  return <KitClassProgress kit={connectivesKit} {...props} />;
}
