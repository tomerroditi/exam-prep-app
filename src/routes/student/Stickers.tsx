import { useTranslation } from "react-i18next";
import { useClassUnits, useMyProgress } from "../../app/session";
import { Content } from "../../components/ui";
import type { Session } from "../../data";
import { albumFor, earnedStickers } from "../../domain/stickers";
import { Mascot } from "../../rewards/Mascot";
import { StickerBadge } from "../../rewards/StickerBadge";
import { UNITS, type UnitDef } from "../../units/registry";

/** One unit's page of the album. */
function UnitAlbum({ session, unit }: { session: Session; unit: UnitDef }) {
  const { t } = useTranslation();
  const { progress, isPending } = useMyProgress(session, unit.id, unit.rules);
  const album = albumFor(unit.rules);
  const earned = earnedStickers(progress, unit.rules);
  return (
    <section className="card">
      <div className="row">
        <Content locale={unit.contentLocale} dir={unit.contentDir}>
          <h2>
            <span aria-hidden="true">{unit.icon}</span> {unit.title()}
          </h2>
        </Content>
        {!isPending && <span className="pill ok">{t("stickers.count", { n: earned.size, total: album.length })}</span>}
      </div>
      {isPending ? (
        <p className="sub">{t("common.loading")}</p>
      ) : (
        <ul className="album">
          {album.map((sticker) => (
            <StickerBadge key={sticker.id} sticker={sticker} earned={earned.has(sticker.id)} levelName={unit.levelName} />
          ))}
        </ul>
      )}
    </section>
  );
}

/**
 * The sticker album: what the child has earned in each unit that is on for their class. It is
 * worked out from their own attempts each time; nothing is stored for it (docs/adr/0003).
 */
export default function Stickers({ session }: { session: Session }) {
  const { t } = useTranslation();
  const classUnits = useClassUnits(session.classRoom?.id ?? "");
  const units = UNITS.filter((u) => classUnits.data?.some((cu) => cu.unitId === u.id));
  return (
    <>
      <div className="card hello">
        <Mascot mood="happy" size={84} />
        <div style={{ flex: 1 }}>
          <h1 style={{ fontSize: 26 }}>{t("stickers.title")}</h1>
          <div className="sub">{t("stickers.intro")}</div>
        </div>
      </div>
      {classUnits.isPending ? <p className="sub">{t("common.loading")}</p> : units.length === 0 && <p className="card sub">{t("studentHome.noUnits")}</p>}
      {units.map((unit) => (
        <UnitAlbum key={unit.id} session={session} unit={unit} />
      ))}
    </>
  );
}
