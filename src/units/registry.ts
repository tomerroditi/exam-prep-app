// The catalogue of subjects and units. It lives in code because a unit is code; the database
// stores only which units are on for a class (docs/adr/0001). This file and the app shell are
// the only shared code that may import a specific unit.
import { groupBySubject, releasedOnly, unitIdsForGrade as idsForGrade } from "../domain/catalogue";
import { adjectivesUnit } from "./adjectives/unit";
import { synonymsUnit } from "./synonyms/unit";
import { factOpinionUnit } from "./fact-opinion/unit";
import { idiomsUnit } from "./idioms/unit";
import { building4Unit } from "./building4/unit";
import { building5Unit } from "./building5/unit";
import { connectivesUnit } from "./connectives/unit";
import { hanukkahUnit } from "./hanukkah/unit";
import { HOLIDAY_UNITS } from "./holidays/catalogue";
import { nounsUnit } from "./nouns/unit";
import { personsUnit } from "./persons/unit";
import { referentsUnit } from "./referents/unit";
import { rootsUnit } from "./roots/unit";
import { homonymsUnit } from "./homonyms/unit";
import { numbersUnit } from "./numbers/unit";
import { genderUnit } from "./gender/unit";
import { punctuationUnit } from "./punctuation/unit";
import { tnufaUnit } from "./tnufa/unit";
import type { SubjectDef, UnitDef } from "./types";

export type { SubjectDef, UnitDef } from "./types";

const ALL_SUBJECTS: SubjectDef[] = [
  { id: "hebrew-language", icon: "📚", bg: "#eadfff", color: "#a78bfa" },
  // Practice for the national Tnufa reading test (מבחני תנופה): the author's exam bank.
  { id: "tnufa", icon: "📝", bg: "#e5dcf8", color: "#baa7e9" },
  // The learning buildings (בנייני למידה): units whose levels are floors.
  { id: "buildings", icon: "🏢", bg: "#fce2cf", color: "#f0bc8f", countKey: "studentHome.buildingCount", building: true },
  // The holidays of the school year (חגים ומועדים): buildings on one template, one per holiday.
  { id: "holidays", icon: "🕯️", bg: "#fde2ec", color: "#f2a7c3", building: true },
];

/** Every unit that can be played. A unit also needs its `units` row in a migration. */
const ALL_UNITS: UnitDef[] = [nounsUnit, connectivesUnit, personsUnit, referentsUnit, rootsUnit, homonymsUnit, numbersUnit, punctuationUnit, genderUnit, adjectivesUnit, synonymsUnit, factOpinionUnit, idiomsUnit, building4Unit, building5Unit, hanukkahUnit, ...HOLIDAY_UNITS, tnufaUnit];

/**
 * The units the production site shows, chosen by the author. Staging, previews and local runs show
 * every unit; production shows only these, so a unit is tried on staging first and released here.
 * Adding an id releases that unit with the next release. Its `units` row is already in production.
 */
const PRODUCTION_UNIT_IDS: readonly string[] = [
  "he-nouns-grade4",
  "he-connectives-grade4",
  "he-persons-tenses-grade4",
  "he-referents-grade4",
  "he-roots-grade4",
  "he-homonyms-grade4",
  "he-numbers-grade4",
  "he-punctuation-grade4",
  "he-gender-number-grade4",
  "he-adjectives-grade4",
  "he-synonyms-grade4",
  "he-fact-opinion-grade4",
  "he-tnufa-grade4",
  "he-building4-grade4",
  "he-building5-grade4",
];

const catalogue = releasedOnly(ALL_SUBJECTS, ALL_UNITS, import.meta.env.MODE === "production" ? PRODUCTION_UNIT_IDS : null);

/** The subjects this environment shows: on production, only those with a released unit. */
export const SUBJECTS: SubjectDef[] = catalogue.subjects;
/** The units this environment shows: on production, only the released ones. */
export const UNITS: UnitDef[] = catalogue.units;

export const unitById = (id: string): UnitDef | undefined => UNITS.find((u) => u.id === id);
export const subjectById = (id: string): SubjectDef | undefined => SUBJECTS.find((s) => s.id === id);
export const unitsOfSubject = (subjectId: string): UnitDef[] => UNITS.filter((u) => u.subjectId === subjectId);

/** The units a new class of this grade starts with. */
export const unitIdsForGrade = (grade: number): string[] => idsForGrade(UNITS, grade);

/** The units that are on for a class, grouped by subject. Subjects with none are left out. */
export const subjectsWithUnits = (onUnitIds: string[]) => groupBySubject(SUBJECTS, UNITS, onUnitIds);
