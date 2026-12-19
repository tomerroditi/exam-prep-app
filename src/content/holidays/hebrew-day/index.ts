// Typed access to יום השפה העברית — עברית בכל החושים, a holiday unit (חגים ומועדים), Hebrew, grade 4.
// pages.raw.ts is a verbatim port of the author's site; this file is the only place that reads it.
import type { HolidayContent } from "../../../units/kit/holiday/types";
import building from "./media/building.webp";
import * as raw from "./pages.raw";

export const CONTENT: HolidayContent = {
  unitId: "he-hebrew-day-grade4",
  picture: { src: building, width: 800, height: 653 },
  // The author's site showed the Hanukkah comic's pictures here, which do not match this comic's
  // story (a word map in class). The panels show their text until pictures of their own come.
  media: {},
  floors: raw.FLOORS,
  texts: raw.TEXTS,
  pass1: raw.PASS1,
  pass3: raw.PASS3,
  writing: raw.WRITING,
  activities: raw.ACTIVITIES,
};
