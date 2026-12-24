import { MEDIA } from "../../content/hanukkah";
import type { BuildingDef } from "../kit/building/types";
import { ACTIVITIES } from "./config";
import { hanukkahKit } from "./kit";
import { Floor1, Floor2, Floor3, Floor4 } from "./pages/Floors";

/** The Hanukkah building as the shared building template runs it: its kit, tasks, floor pages and picture. */
export const hanukkah: BuildingDef = {
  kit: hanukkahKit,
  activities: ACTIVITIES,
  floors: [Floor1, Floor2, Floor3, Floor4],
  picture: { src: MEDIA.building, width: 800, height: 653 },
};
