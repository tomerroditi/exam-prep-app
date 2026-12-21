import KitClassProgress from "../../kit/ClassProgress";
import type { UnitClassProgressProps } from "../../types";
import { numbersKit } from "../kit";

/** The teacher's view of one class in the numbers unit. */
export default function ClassProgress(props: UnitClassProgressProps) {
  return <KitClassProgress kit={numbersKit} {...props} />;
}
