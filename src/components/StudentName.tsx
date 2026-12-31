import { useTranslation } from "react-i18next";
import { isTestStudent } from "../domain/testStudent";

/** A student's name in a teacher's table. The teacher's own test student carries a mark, which also colours its row. */
export function StudentName({ name }: { name: string }) {
  const { t } = useTranslation();
  return (
    <>
      <b dir="auto">{name}</b>
      {isTestStudent(name) && <span className="test-mark">{t("teacher.testStudent")}</span>}
    </>
  );
}
