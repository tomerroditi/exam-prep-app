import KitClassProgress from "../../kit/ClassProgress";
import type { UnitClassProgressProps } from "../../types";
import { factOpinionKit } from "../kit";

/** The teacher's view of one class in the fact-and-opinion unit. */
export default function ClassProgress(props: UnitClassProgressProps) {
  return <KitClassProgress kit={factOpinionKit} {...props} />;
}
