import KitClassProgress from "../../kit/ClassProgress";
import type { UnitClassProgressProps } from "../../types";
import { genderKit } from "../kit";

/** The teacher's view of one class in the gender unit. */
export default function ClassProgress(props: UnitClassProgressProps) {
  return <KitClassProgress kit={genderKit} {...props} />;
}
