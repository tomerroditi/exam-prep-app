import { Suspense } from "react";
import { Link, Navigate, useParams } from "react-router";
import { useTranslation } from "react-i18next";
import { classLabel } from "../../app/labels";
import { PreviewProvider, useMyClasses } from "../../app/session";
import type { Session } from "../../data";
import { BONUS_GAMES } from "../../games/registry";
import { MuteButton } from "../../rewards/MuteButton";
import { RewardsProvider } from "../../rewards/RewardsProvider";
import { unitById } from "../../units/registry";

const ALL_BONUS_GAMES = BONUS_GAMES.map((g) => g.id);

/**
 * A teacher tries a unit the way the students of a class see it: every level open and every
 * bonus game there, whether or not it is on. Nothing is saved (`PreviewProvider`).
 */
export default function UnitPreview({ session }: { session: Session }) {
  const { t } = useTranslation();
  const { classId = "", unitId = "" } = useParams();
  const classes = useMyClasses(session);
  const loading = <p className="sub">{t("common.loading")}</p>;

  if (classes.isPending) return loading;
  const classRoom = classes.data?.find((cl) => cl.id === classId);
  const unit = unitById(unitId);
  // The address is user input: a class that is not this teacher's, or a unit that does not exist, goes back.
  if (!classRoom || !unit) return <Navigate to="/teacher" replace />;
  const base = `/teacher/class/${classRoom.id}/preview/${unit.id}`;

  return (
    <PreviewProvider>
      <RewardsProvider allowed={classRoom.soundOn}>
        <div className="preview-bar" role="note">
          <span>
            <b>{t("preview.title")}</b> {t("preview.body", { cls: classLabel(t, classRoom) })}
          </span>
          <span className="row">
            <MuteButton />
            <Link to={`/teacher/class/${classRoom.id}/units?folder=${unit.subjectId}&unit=${unit.id}`} className="btn small">
              {t("preview.back")}
            </Link>
          </span>
        </div>
        <Suspense fallback={loading}>
          <unit.Pages session={session} base={base} unlockAll bonusGames={ALL_BONUS_GAMES} />
        </Suspense>
      </RewardsProvider>
    </PreviewProvider>
  );
}
