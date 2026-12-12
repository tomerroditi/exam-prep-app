import { lazy } from "react";
import { CONTENT_DIR, CONTENT_LOCALE, UNIT_ID } from "../../content/referents";
import { c } from "../../content/referents/strings";
import type { UnitDef } from "../types";
import { RULES } from "./rules";

/** Hebrew referents (מאזכרים), grade 4: words that point back at something already said. Its screens load on demand. */
export const referentsUnit: UnitDef = {
  id: UNIT_ID,
  subjectId: "hebrew-language",
  grade: 4,
  icon: "🕵️",
  bg: "#d4f1ff",
  color: "#6cc4f0",
  title: () => c("unit.title"),
  subtitle: () => c("unit.subtitle"),
  contentLocale: CONTENT_LOCALE,
  contentDir: CONTENT_DIR,
  rules: RULES,
  Pages: lazy(() => import("./pages/ReferentsPages")),
  ClassProgress: lazy(() => import("./pages/ClassProgress")),
};
