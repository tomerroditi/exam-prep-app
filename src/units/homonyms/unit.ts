import { lazy } from "react";
import { CONTENT_DIR, CONTENT_LOCALE, UNIT_ID } from "../../content/homonyms";
import { c } from "../../content/homonyms/strings";
import { playShortcuts } from "../shortcuts";
import type { UnitDef } from "../types";
import { ACTIVITIES } from "./config";
import { RULES } from "./rules";

/** Hebrew homographs and homophones (מילים הומוגרפיות והומופוניות), grade 4. Its screens load on demand. */
export const homonymsUnit: UnitDef = {
  id: UNIT_ID,
  subjectId: "hebrew-language",
  grade: 4,
  icon: "👀",
  bg: "#d4f1ff",
  color: "#6cc4f0",
  title: () => c("unit.title"),
  subtitle: () => c("unit.subtitle"),
  contentLocale: CONTENT_LOCALE,
  contentDir: CONTENT_DIR,
  rules: RULES,
  shortcuts: () => playShortcuts(ACTIVITIES, c),
  Pages: lazy(() => import("./pages/HomonymsPages")),
  ClassProgress: lazy(() => import("./pages/ClassProgress")),
};
