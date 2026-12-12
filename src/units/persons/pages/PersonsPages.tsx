import KitPages from "../../kit/KitPages";
import type { UnitPagesProps } from "../../types";
import { personsKit } from "../kit";

/** The persons, tenses and imperative unit's screens, mounted by the app shell under `base`. */
export default function PersonsPages(props: UnitPagesProps) {
  return <KitPages kit={personsKit} {...props} />;
}
