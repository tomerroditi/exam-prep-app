import { Suspense, useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router";
import { useTranslation } from "react-i18next";
import { useMyProgress, usePreview, useRecordAttempt } from "../app/session";
import { useLeaveGuard } from "../components/LeaveGuard";
import type { Session } from "../data";
import { isUnlocked, type ProgressRules } from "../domain/progress";
import { newStickers, withRound, type Sticker } from "../domain/stickers";
import { CountUp, ResultCheer } from "../rewards/Celebration";
import { PlayFxProvider } from "../rewards/PlayFx";
import { StickerRow } from "../rewards/StickerBadge";
import { bonusActivityId, bonusGameById } from "./registry";
import type { BonusResult, BonusRound } from "./types";

interface Finished {
  result: BonusResult;
  score: number;
  newBest: boolean;
  stickers: Sticker[];
}

interface BonusPlayProps {
  session: Session;
  base: string;
  unlockAll: boolean;
  /** The ids of the bonus games that are on for the class. */
  bonusGames: string[];
  unitId: string;
  rules: ProgressRules;
  /** A fresh round of the unit's own questions at a level. Called once per round. */
  makeRound: (level: number, count: number) => BonusRound;
}

/**
 * A unit's page for one bonus game: the frame, the game shell, saving the round and the result.
 * The unit mounts it at `bonus/:gameId/:level` and gives it rounds of its own questions.
 */
export default function BonusPlay(props: BonusPlayProps) {
  const { gameId, level } = useParams();
  return <BonusPage key={`${gameId}/${level}`} {...props} />;
}

function BonusPage({
  session,
  base,
  unlockAll,
  bonusGames,
  unitId,
  rules,
  makeRound,
}: BonusPlayProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const params = useParams();
  const preview = usePreview();
  const { progress, isPending } = useMyProgress(session, unitId, rules);
  const save = useRecordAttempt(session);
  const [done, setDone] = useState<Finished | null>(null);
  const [roundNo, setRoundNo] = useState(0);

  const game = bonusGameById(params.gameId ?? "");
  const level = Number(params.level);
  // The address is user input: a game that is off for the class, or a locked level, goes back to the unit.
  const allowed = game && bonusGames.includes(game.id) && Number.isInteger(level) && level >= 0 && level < rules.levelCount;
  const [round, setRound] = useState<BonusRound | null>(() => (allowed ? makeRound(level, game.questions) : null));

  const playable = !isPending && !!allowed && !!round && isUnlocked(progress, level, rules, unlockAll);
  // Mid-round, leaving by any way (a button, the sidebar, the browser's Back) asks first.
  const guard = useLeaveGuard(playable && !done, t("play.leaveConfirm"));

  if (isPending) return <p className="sub">{t("common.loading")}</p>;
  if (!playable || !game || !round) return <Navigate to={base} replace />;

  const activityId = bonusActivityId(game.id);
  const goal = Math.max(1, Math.ceil((round.length * rules.pass) / 100));
  const backToTasks = `${base}?level=${level}`;
  const leave = () => void navigate(backToTasks);

  function finish(result: BonusResult) {
    const score = Math.round((result.correct / result.total) * 100);
    const after = withRound(progress, { activityId, level, score });
    const oldBest = progress.best[level][activityId];
    setDone({ result, score, newBest: oldBest !== undefined && score > oldBest, stickers: newStickers(progress, after, rules) });
    save.mutate({ unitId, activityId, level, score, correct: result.correct, total: result.total, topics: result.topics });
    window.scrollTo(0, 0);
  }

  const levelTag = rules.levelCount > 1 && <span className="tag">{t("level", { name: t(`levels.${level}`) })}</span>;
  const title = (
    <h2>
      <span aria-hidden="true">{game.icon}</span> {t(`bonus.games.${game.id}.name`)} <span className="pill">{t("bonus.badge")}</span>
    </h2>
  );

  if (done) {
    const passed = done.score >= rules.pass;
    return (
      <>
        <ResultCheer score={done.score} pass={rules.pass} newBest={done.newBest}>
          <StickerRow stickers={done.stickers} />
        </ResultCheer>
        <div className="card" style={{ textAlign: "center" }}>
          {levelTag}
          {title}
          <div className="result-big">
            <CountUp to={done.score} suffix="%" />
          </div>
          <div>{t("bonus.result.outOf", { correct: done.result.correct, total: done.result.total })}</div>
          <h2 style={{ marginBlockStart: 8 }}>{t(`bonus.games.${game.id}.${passed ? "won" : "almost"}`)}</h2>
          <div className="sub" style={{ marginBlockStart: 6 }} role="status">
            {preview ? t("preview.notSaved") : save.isSuccess ? t("bonus.result.saved") : save.isError ? t("bonus.result.saveFailed") : ""}
          </div>
          <div className="footer" style={{ marginBlockStart: 14 }}>
            <button
              type="button"
              className="btn primary"
              onClick={() => {
                setRound(makeRound(level, game.questions));
                setRoundNo((n) => n + 1);
                setDone(null);
              }}
            >
              {t("bonus.result.again")}
            </button>
            <button type="button" className="btn home" onClick={() => void navigate(backToTasks)}>
              {t("common.toTasks")}
            </button>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <div className="row">
        <div>
          {levelTag}
          {title}
        </div>
        <button type="button" className="btn home" onClick={leave}>
          {t("common.toTasks")}
        </button>
      </div>
      <PlayFxProvider key={roundNo}>
        <Suspense fallback={<p className="sub">{t("common.loading")}</p>}>
          <game.Game round={round} goal={goal} onFinish={finish} />
        </Suspense>
      </PlayFxProvider>
      <div className="footer play-end">
        <button type="button" className="btn home" onClick={leave}>
          {t("common.backToTasks")}
        </button>
      </div>
      {guard}
    </>
  );
}
