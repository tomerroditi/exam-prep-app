import { useTranslation } from "react-i18next";
import type { Sticker } from "../domain/stickers";

/** A sticker's name and how it is earned, in the UI language. */
export function useStickerText() {
  const { t } = useTranslation();
  const level = (s: Sticker) => (s.level === undefined ? "" : t(`levels.${s.level}`));
  return {
    name: (s: Sticker) => t(`stickers.${s.kind}.name`, { level: level(s) }),
    hint: (s: Sticker) => t(`stickers.${s.kind}.hint`, { level: level(s) }),
  };
}

/** One slot of the album: the sticker in colour once earned, a grey outline with a hint before. */
export function StickerBadge({ sticker, earned }: { sticker: Sticker; earned: boolean }) {
  const { t } = useTranslation();
  const text = useStickerText();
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
export function StickerRow({ stickers }: { stickers: Sticker[] }) {
  const { t } = useTranslation();
  const text = useStickerText();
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
