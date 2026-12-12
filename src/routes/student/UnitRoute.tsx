import { Suspense } from "react";
import { Navigate, useParams } from "react-router";
import { useTranslation } from "react-i18next";
import { useClassBonusGames, useClassUnits } from "../../app/session";
import type { Session } from "../../data";
import { unitById } from "../../units/registry";

/** Mounts one unit's own pages, if that unit is on for the student's class. */
export default function UnitRoute({ session }: { session: Session }) {
  const { t } = useTranslation();
  const { unitId = "" } = useParams();
  const classUnits = useClassUnits(session.classRoom?.id ?? "");
  const bonusGames = useClassBonusGames(session.classRoom?.id ?? "");
  const loading = <p className="sub">{t("common.loading")}</p>;

  if (classUnits.isPending || bonusGames.isPending) return loading;
  const unit = unitById(unitId);
  const classUnit = classUnits.data?.find((cu) => cu.unitId === unitId);
  // The address is user input: a unit that does not exist or is off for this class goes home.
  if (!unit || !classUnit) return <Navigate to="/" replace />;

  return (
    <Suspense fallback={loading}>
      <unit.Pages session={session} base={`/unit/${unit.id}`} unlockAll={classUnit.unlockAll} bonusGames={bonusGames.data ?? []} />
    </Suspense>
  );
}
