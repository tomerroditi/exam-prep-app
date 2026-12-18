// Typed access to יום השפה העברית — עברית בכל החושים, a holiday unit (חגים ומועדים), Hebrew, grade 4.
// pages.raw.ts is a verbatim port of the author's site; this file is the only place that reads it.
import type { HolidayContent } from "../../../units/kit/holiday/types";
import building from "./media/building.webp";
import panel1 from "./media/panel-1.webp";
import panel2 from "./media/panel-2.webp";
import panel3 from "./media/panel-3.webp";
import panel4 from "./media/panel-4.webp";
import * as raw from "./pages.raw";

export const CONTENT: HolidayContent = {
  unitId: "he-hebrew-day-grade4",
  picture: { src: building, width: 800, height: 653 },
  media: { panel1, panel2, panel3, panel4 },
  floors: raw.FLOORS,
  texts: raw.TEXTS,
  pass1: raw.PASS1,
  pass3: raw.PASS3,
  writing: raw.WRITING,
  activities: raw.ACTIVITIES,
};
