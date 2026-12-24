import type { TFunction } from "i18next";

/** "ד׳ 3" / "4-3": how a class is shown everywhere. Pass `lng` to force the content language. */
export function classLabel(t: TFunction, cls: { grade: number; classNumber: number }, lng?: string): string {
  const opts = lng ? { lng } : {};
  return t("classLabel", { ...opts, grade: t(`grades.${cls.grade}`, opts), number: cls.classNumber });
}

/** "Name · City", or the name alone when there is no city: how a school is shown everywhere. */
export function schoolLabel(school: { name: string; city: string }): string {
  return school.city ? `${school.name} · ${school.city}` : school.name;
}

/** A unit that names its own levels (a building's floors) instead of easy, medium and hard. */
export type LevelNamer = (level: number) => string;

/** A level's name: the unit's own when it has one, else "easy" / "medium" / "hard". */
export function levelLabel(t: TFunction, level: number, own?: LevelNamer, lng?: string): string {
  return own ? own(level) : t(`levels.${level}`, lng ? { lng } : {});
}

/** "Level easy", or the unit's own name for the level ("Floor 2") as it is. */
export function levelTag(t: TFunction, level: number, own?: LevelNamer, lng?: string): string {
  return own ? own(level) : t("level", { name: t(`levels.${level}`, lng ? { lng } : {}), ...(lng ? { lng } : {}) });
}
