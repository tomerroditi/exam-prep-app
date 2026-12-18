import { LYRICS, MEDIA, STANZA_EXPLAINER } from "../../content/building4";
import type { BuildingDef } from "../kit/building/types";
import { ACTIVITIES } from "./config";
import { building4Kit } from "./kit";
import { Floor1, Floor2, Floor3, Floor4 } from "./pages/Floors";

/** Building 4 as the shared building template runs it: its kit, tasks, floor pages, picture and song. */
export const building4: BuildingDef = {
  kit: building4Kit,
  activities: ACTIVITIES,
  floors: [Floor1, Floor2, Floor3, Floor4],
  picture: { src: MEDIA.building, width: 800, height: 653 },
  lyrics: { stanzas: LYRICS, explainer: STANZA_EXPLAINER },
};
