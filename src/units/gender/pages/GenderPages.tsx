import KitPages from "../../kit/KitPages";
import type { UnitPagesProps } from "../../types";
import { genderKit } from "../kit";

/** The gender unit's screens, mounted by the app shell under `base`. */
export default function GenderPages(props: UnitPagesProps) {
  return <KitPages kit={genderKit} {...props} />;
}
