// Pure rules about the catalogue of subjects and units: what a class starts with and what a
// student sees. The catalogue itself (the registry) is passed in, so this stays free of content.

export interface CatalogueUnit {
  id: string;
  subjectId: string;
  /** The grade the unit is written for. */
  grade: number;
}

/** The units a new class of this grade starts with: the ones written for that grade. */
export function unitIdsForGrade(units: CatalogueUnit[], grade: number): string[] {
  return units.filter((u) => u.grade === grade).map((u) => u.id);
}

/**
 * The units that are on for a class, grouped by subject, in catalogue order. A subject with no
 * unit on is left out, and so is an id that is on but no longer in the catalogue.
 */
export function groupBySubject<S extends { id: string }, U extends CatalogueUnit>(subjects: S[], units: U[], onUnitIds: string[]): { subject: S; units: U[] }[] {
  const on = new Set(onUnitIds);
  return subjects.map((subject) => ({ subject, units: units.filter((u) => u.subjectId === subject.id && on.has(u.id)) })).filter((group) => group.units.length > 0);
}

/** Units for a teacher's Units page: the class's own grade first, then the rest by grade. */
export function orderForGrade<U extends CatalogueUnit>(units: U[], grade: number): U[] {
  return [...units].sort((a, b) => Number(b.grade === grade) - Number(a.grade === grade) || a.grade - b.grade);
}

/**
 * The catalogue an environment shows: with a release list, only the units on it, and only the
 * subjects that still have a unit. With none (`null`), everything. A class may still have a
 * held-back unit switched on in the database; `groupBySubject` leaves it out.
 */
export function releasedOnly<S extends { id: string }, U extends CatalogueUnit>(subjects: S[], units: U[], releasedIds: readonly string[] | null): { subjects: S[]; units: U[] } {
  if (releasedIds === null) return { subjects, units };
  const released = new Set(releasedIds);
  const kept = units.filter((u) => released.has(u.id));
  return { subjects: subjects.filter((s) => kept.some((u) => u.subjectId === s.id)), units: kept };
}
