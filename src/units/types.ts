// What every unit gives the app shell. A unit is self-contained under src/units/<unit>/ and
// src/content/<unit>/; shared screens reach it only through these shapes and the registry.
import type { ComponentType, LazyExoticComponent } from "react";
import type { RosterEntry, Session } from "../data";
import type { ProgressRules } from "../domain/progress";

/** A school subject. Its name is UI chrome: `subjects.<id>` in the locale files. */
export interface SubjectDef {
  id: string;
  icon: string;
  bg: string;
  color: string;
  /** How the subject's tile counts its units, when not "N units" (`studentHome.unitCount`). */
  countKey?: string;
  /** Its units are buildings (levels are floors), drawn as buildings on the student home. */
  building?: true;
}

export interface UnitPagesProps {
  session: Session;
  /** Where the unit's pages are mounted, e.g. `/unit/he-nouns-grade4`. */
  base: string;
  /** Teacher override for this class and unit: every level is open. */
  unlockAll: boolean;
  /** The ids of the bonus games that are on for the class (`src/games/registry.ts`). */
  bonusGames: string[];
}

export interface UnitClassProgressProps {
  /** The class's students, each with their attempts in this unit only. */
  roster: RosterEntry[];
  /** The class label in the unit's content language, for the report text. */
  className: string;
  unlockAll: boolean;
}

/** One place inside a unit that a teacher can open without looking for it. */
export interface Shortcut {
  /** The heading it stands under: `classPage.shortcuts.<group>`. */
  group: "floors" | "games" | "tasks" | "exams";
  icon: string;
  /** In the unit's content language. */
  label: string;
  /** Added to the unit's address: `/play/sort/0`, `?level=2`. */
  to: string;
}

export interface UnitDef {
  /** Equals `units.id` in the database: attempts and class units point at it. */
  id: string;
  subjectId: string;
  /** The grade the unit is written for. A new class of this grade starts with the unit on. */
  grade: number;
  icon: string;
  bg: string;
  color: string;
  /** Teaching content, in the unit's own language whatever the UI locale is. */
  title: () => string;
  subtitle: () => string;
  contentLocale: string;
  contentDir: "rtl" | "ltr";
  rules: ProgressRules;
  /** The unit's own name for a level, in the content language ("קומה 2"), when it is not easy, medium or hard. */
  levelName?: (level: number) => string;
  /** The unit's floors, games or exams, for the teacher's Units page. */
  shortcuts: () => Shortcut[];
  /** The unit's own screens. Lazy: a child downloads only the unit they open. */
  Pages: LazyExoticComponent<ComponentType<UnitPagesProps>>;
  /** The teacher's progress table for one class in this unit. */
  ClassProgress: LazyExoticComponent<ComponentType<UnitClassProgressProps>>;
}
