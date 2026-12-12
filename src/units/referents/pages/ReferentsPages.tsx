import KitPages from "../../kit/KitPages";
import type { UnitPagesProps } from "../../types";
import { referentsKit } from "../kit";

/** The referents unit's screens, mounted by the app shell under `base`. */
export default function ReferentsPages(props: UnitPagesProps) {
  return <KitPages kit={referentsKit} {...props} />;
}
