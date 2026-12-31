import { lazy } from "react";
import { CONTENT_DIR, CONTENT_LOCALE, EXAM_COUNT, UNIT_ID } from "../../content/tnufa/meta";
import { c } from "../../content/tnufa/strings";
import type { Shortcut, UnitDef } from "../types";
import { RULES } from "./config";

/** The Tnufa exam bank (מאגר מבחני תנופה), grade 4: twelve exams, a simulation and a plan. Its screens load on demand. */
export const tnufaUnit: UnitDef = {
  id: UNIT_ID,
  subjectId: "tnufa",
  grade: 4,
  icon: "📝",
  bg: "#e5dcf8",
  color: "#baa7e9",
  title: () => c("unit.title"),
  subtitle: () => c("unit.subtitle"),
  contentLocale: CONTENT_LOCALE,
  contentDir: CONTENT_DIR,
  rules: RULES,
  shortcuts: () => [
    ...Array.from({ length: EXAM_COUNT }, (_, i): Shortcut => ({ group: "exams", icon: "📝", label: c("unit.examShort", { n: i + 1 }), to: `/mivhan/${i + 1}` })),
    { group: "exams", icon: "⏱️", label: c("key.sim"), to: "/simulatsia" },
  ],
  Pages: lazy(() => import("./pages/BankPages")),
  ClassProgress: lazy(() => import("./pages/ClassProgress")),
};
