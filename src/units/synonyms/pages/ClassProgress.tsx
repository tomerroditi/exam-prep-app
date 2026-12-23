import KitClassProgress from "../../kit/ClassProgress";
import type { UnitClassProgressProps } from "../../types";
import { synonymsKit } from "../kit";

/** The teacher's view of one class in the synonyms unit. */
export default function ClassProgress(props: UnitClassProgressProps) {
  return <KitClassProgress kit={synonymsKit} {...props} />;
}
