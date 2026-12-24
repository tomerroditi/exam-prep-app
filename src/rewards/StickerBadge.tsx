import { useTranslation } from "react-i18next";
import { levelLabel, type LevelNamer } from "../app/labels";
import type { Sticker } from "../domain/stickers";

/** A sticker's name and how it is earned, in the UI language. */
export function useStickerText(levelName?: LevelNamer) {
  const { t } = useTranslation();
  const level = (s: Sticker) => (s.level === undefined ? "" : levelLabel(t, s.level, levelName));
  return {
    // A unit's own level name ("קומה 2") stands alone, without the word "level" around it.
    name: (s: Sticker) => t(`stickers.${s.kind}.${s.level !== undefined && levelName ? "nameOwn" : "name"}`, { level: level(s) }),
    hint: (s: Sticker) => t(`stickers.${s.kind}.${s.level !== undefined && levelName ? "hintOwn" : "hint"}`, { level: level(s) }),
  };
}

/** One slot of the album: the sticker in colour once earned, a grey outline with a hint before. */
export function StickerBadge({ sticker, earned, levelName }: { sticker: Sticker; earned: boolean; levelName?: LevelNamer }) {
  const { t } = useTranslation();
  const text = useStickerText(levelName);
  return (
    <li className={`sticker ${earned ? "got" : "todo"}`}>
      <span className="art" aria-hidden="true">
        {sticker.icon}
      </span>
      <b>{text.name(sticker)}</b>
      <small>{earned ? t("stickers.earned") : text.hint(sticker)}</small>
    </li>
  );
}

/** The stickers a round has just earned, shown on the result screen. */
export function StickerRow({ stickers, levelName }: { stickers: Sticker[]; levelName?: LevelNamer }) {
  const { t } = useTranslation();
  const text = useStickerText(levelName);
  if (!stickers.length) return null;
  return (
    <div className="new-stickers" role="status">
      <b>{t("stickers.new", { count: stickers.length })}</b>
      <ul>
        {stickers.map((s) => (
          <li key={s.id}>
            <span className="art" aria-hidden="true">
              {s.icon}
            </span>
            {text.name(s)}
          </li>
        ))}
      </ul>
    </div>
  );
}
