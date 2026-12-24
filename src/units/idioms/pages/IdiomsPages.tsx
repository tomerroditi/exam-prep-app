import KitPages from "../../kit/KitPages";
import type { UnitPagesProps } from "../../types";
import { idiomsKit } from "../kit";

/** The idioms unit's screens, mounted by the app shell under `base`. */
export default function IdiomsPages(props: UnitPagesProps) {
  return <KitPages kit={idiomsKit} {...props} />;
}
