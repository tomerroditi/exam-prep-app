import KitClassProgress from "../../kit/ClassProgress";
import type { UnitClassProgressProps } from "../../types";
import { rootsKit } from "../kit";

/** The teacher's view of one class in the roots unit. */
export default function ClassProgress(props: UnitClassProgressProps) {
  return <KitClassProgress kit={rootsKit} {...props} />;
}
