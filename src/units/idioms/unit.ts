import { lazy } from "react";
import { CONTENT_DIR, CONTENT_LOCALE, UNIT_ID } from "../../content/idioms";
import { c } from "../../content/idioms/strings";
import { playShortcuts } from "../shortcuts";
import type { UnitDef } from "../types";
import { ACTIVITIES } from "./config";
import { RULES } from "./rules";

/** Hebrew expressions, idioms and proverbs (ביטויים, ניבים ופתגמים), grade 4. Its screens load on demand. */
export const idiomsUnit: UnitDef = {
  id: UNIT_ID,
  subjectId: "hebrew-language",
  grade: 4,
  icon: "💬",
  bg: "#ffe9f0",
  color: "#f59ab8",
  title: () => c("unit.title"),
  subtitle: () => c("unit.subtitle"),
  contentLocale: CONTENT_LOCALE,
  contentDir: CONTENT_DIR,
  rules: RULES,
  shortcuts: () => playShortcuts(ACTIVITIES, c),
  Pages: lazy(() => import("./pages/IdiomsPages")),
  ClassProgress: lazy(() => import("./pages/ClassProgress")),
};
