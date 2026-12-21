import KitPages from "../../kit/KitPages";
import type { UnitPagesProps } from "../../types";
import { homonymsKit } from "../kit";

/** The homonyms unit's screens, mounted by the app shell under `base`. */
export default function HomonymsPages(props: UnitPagesProps) {
  return <KitPages kit={homonymsKit} {...props} />;
}
