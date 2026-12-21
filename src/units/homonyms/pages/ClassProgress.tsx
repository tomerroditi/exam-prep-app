import KitClassProgress from "../../kit/ClassProgress";
import type { UnitClassProgressProps } from "../../types";
import { homonymsKit } from "../kit";

/** The teacher's view of one class in the homonyms unit. */
export default function ClassProgress(props: UnitClassProgressProps) {
  return <KitClassProgress kit={homonymsKit} {...props} />;
}
