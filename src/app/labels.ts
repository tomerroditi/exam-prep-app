import type { TFunction } from "i18next";

/** "ד׳ 3" / "4-3": how a class is shown everywhere. Pass `lng` to force the content language. */
export function classLabel(t: TFunction, cls: { grade: number; classNumber: number }, lng?: string): string {
  const opts = lng ? { lng } : {};
  return t("classLabel", { ...opts, grade: t(`grades.${cls.grade}`, opts), number: cls.classNumber });
}
