import { lazy } from "react";
import { CONTENT_DIR, CONTENT_LOCALE, UNIT_ID } from "../../content/fact-opinion";
import { c } from "../../content/fact-opinion/strings";
import { playShortcuts } from "../shortcuts";
import type { UnitDef } from "../types";
import { ACTIVITIES } from "./config";
import { RULES } from "./rules";

/** Hebrew fact and opinion (עובדה ודעה), grade 4. Its screens load on demand. */
export const factOpinionUnit: UnitDef = {
  id: UNIT_ID,
  subjectId: "hebrew-language",
  grade: 4,
  icon: "⚖️",
  bg: "#d6f7dc",
  color: "#6fd18a",
  title: () => c("unit.title"),
  subtitle: () => c("unit.subtitle"),
  contentLocale: CONTENT_LOCALE,
  contentDir: CONTENT_DIR,
  rules: RULES,
  shortcuts: () => playShortcuts(ACTIVITIES, c),
  Pages: lazy(() => import("./pages/FactOpinionPages")),
  ClassProgress: lazy(() => import("./pages/ClassProgress")),
};
