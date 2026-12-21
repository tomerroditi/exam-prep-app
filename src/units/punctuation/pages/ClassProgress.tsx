import KitClassProgress from "../../kit/ClassProgress";
import type { UnitClassProgressProps } from "../../types";
import { punctuationKit } from "../kit";

/** The teacher's view of one class in the punctuation unit. */
export default function ClassProgress(props: UnitClassProgressProps) {
  return <KitClassProgress kit={punctuationKit} {...props} />;
}
