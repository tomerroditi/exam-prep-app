import KitClassProgress from "../../kit/ClassProgress";
import type { UnitClassProgressProps } from "../../types";
import { referentsKit } from "../kit";

/** The teacher's view of one class in the referents unit. */
export default function ClassProgress(props: UnitClassProgressProps) {
  return <KitClassProgress kit={referentsKit} {...props} />;
}
