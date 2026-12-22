import KitPages from "../../kit/KitPages";
import type { UnitPagesProps } from "../../types";
import { adjectivesKit } from "../kit";

/** The adjectives unit's screens, mounted by the app shell under `base`. */
export default function AdjectivesPages(props: UnitPagesProps) {
  return <KitPages kit={adjectivesKit} {...props} />;
}
